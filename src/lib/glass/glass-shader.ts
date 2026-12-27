import { profileBounds } from './glass-profile.ts';

const { radius, bottom, top } = profileBounds;
const float = (value: number) => value.toFixed(4);

export const vertexShader = `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`;

/**
 * Suit chaque rayon à travers l'air, le verre et le vin : réfraction à chaque
 * paroi, reflet de Fresnel, absorption de la lumière selon l'épaisseur traversée.
 */
export const fragmentShader = `#version 300 es
precision highp float;
precision highp sampler2D;
out vec4 fragColor;

uniform vec2 uResolution;
uniform vec3 uFraming;        // centre x, centre y, pixels par unité
uniform int uSamples;
uniform float uTime;
uniform float uTilt;          // inclinaison du verre
uniform vec2 uSlosh;          // inclinaison du vin par rapport à l'horizontale
uniform float uFill;
uniform float uRipple;
uniform float uStream;        // filet versé, 0..1
uniform vec3 uAbsorption;
uniform vec3 uGlow;
uniform float uHaze;
uniform float uLegs;
uniform float uCoat;          // hauteur mouillée au-dessus du vin
uniform float uCoatAge;
uniform vec3 uBackground[5];
uniform float uDark;
uniform sampler2D uDistances;
uniform sampler2D uNormals;

const int AIR = 0, GLASS = 1, WINE = 2;
const float IOR_GLASS = 1.5, IOR_WINE = 1.345;
const vec3 PIVOT = vec3(0.0, 1.42, 0.0);
const vec3 EYE = vec3(0.0, 2.75, 5.4);

vec2 profileUv(vec2 p) {
	vec2 uv = vec2(p.x / ${float(radius)}, (p.y - ${float(bottom)}) / ${float(top - bottom)});
	return (clamp(uv, 0.0, 1.0) * vec2(127.0, 511.0) + 0.5) / vec2(128.0, 512.0);
}
// x : extérieur, y : cavité
vec2 profileDistance(vec3 p) {
	vec2 q = vec2(length(p.xz), p.y);
	vec2 c = clamp(q, vec2(0.0, ${float(bottom)}), vec2(${float(radius)}, ${float(top)}));
	return texture(uDistances, profileUv(q)).xy + length(q - c);
}
vec3 revolve(vec2 n, vec3 p) {
	float r = max(length(p.xz), 1e-4);
	return normalize(vec3(n.x * p.x / r, n.y, n.x * p.z / r));
}
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }

vec3 gLiquidUp;
vec3 gStreamAxis;
vec3 gWorldUp;
float liquid(vec3 p, float inner) {
	float level = dot(p - vec3(0.0, uFill, 0.0), gLiquidUp);
	// Le ménisque : le vin remonte le long de la paroi.
	level -= 0.013 * exp(min(inner, 0.0) / 0.011);
	if (uRipple > 0.001) {
		float r = length(p.xz - gStreamAxis.xz);
		level -= uRipple * (0.011 * sin(r * 46.0 - uTime * 21.0) * exp(-r * 3.5) + 0.007 * sin(p.x * 23.0 + uTime * 13.0) * sin(p.z * 19.0 - uTime * 11.0));
	}
	return level;
}
float stream(vec3 p) {
	if (uStream < 0.01) return 1e3;
	float y = p.y;
	// Le filet tombe à la verticale, même si on incline le verre.
	vec3 fromAxis = p - gStreamAxis - vec3(0.0, uFill, 0.0);
	fromAxis -= gWorldUp * dot(fromAxis, gWorldUp);
	fromAxis.xz += 0.006 * vec2(sin(y * 17.0 + uTime * 24.0), cos(y * 13.0 + uTime * 19.0));
	float radius = uStream * (0.017 + 0.011 * smoothstep(1.2, 3.2, y) + 0.003 * sin(y * 38.0 + uTime * 40.0));
	// Le filet naît sous le titre de l'écran.
	radius *= 1.0 - smoothstep(2.75, 3.2, y);
	return (length(fromAxis) - radius) * 0.75;
}
float wineBody(vec3 p, float inner) {
	return min(max(inner, liquid(p, inner)), max(stream(p), uFill - 0.05 - p.y));
}
vec3 wineNormal(vec3 p, float inner) {
	const float e = 0.003;
	vec3 slope = vec3(0.0);
	float base = wineBody(p, inner);
	for (int i = 0; i < 3; i++) {
		vec3 offset = vec3(i == 0 ? e : 0.0, i == 1 ? e : 0.0, i == 2 ? e : 0.0);
		slope += offset * (wineBody(p + offset, profileDistance(p + offset).y) - base);
	}
	return normalize(slope);
}

// ---- Décor : le dégradé Di.Vinalisa derrière, un studio photo autour.
vec3 backdrop(vec2 uv) {
	vec3 color = uBackground[0];
	vec2 aspect = vec2(1.0, uResolution.y / uResolution.x);
	vec2 q = uv * aspect;
	vec2 spots[4] = vec2[4](vec2(0.98, 0.95), vec2(-0.02, 0.62), vec2(0.95, 0.22), vec2(0.05, 1.02));
	for (int i = 0; i < 4; i++) {
		float d = length(q - spots[i] * aspect) / 0.72;
		color = mix(color, uBackground[i + 1], 0.95 * smoothstep(1.0, 0.0, d));
	}
	// Une lueur derrière le verre fait vibrer la couleur du vin.
	vec2 glass = uFraming.xy / uResolution;
	float halo = smoothstep(0.75, 0.0, length((uv - glass) * aspect));
	return color * mix(1.0, 1.0 + 0.45 * uDark, halo) + uDark * halo * vec3(0.07, 0.035, 0.03);
}
float panel(vec2 p, vec2 center, vec2 size, float blur) {
	vec2 d = abs(p - center) - size;
	return (1.0 - smoothstep(-blur, blur, d.x)) * (1.0 - smoothstep(-blur, blur, d.y));
}
vec3 studio(vec3 p, vec3 d) {
	float up = d.y * 0.5 + 0.5;
	vec3 room = mix(uBackground[0] * 0.25, uBackground[1] * 0.5, up) * mix(0.75, 0.5, uDark);
	vec3 light = vec3(0.0);
	if (d.x < -0.01) {
		vec3 q = p + d * ((-3.2 - p.x) / d.x);
		light += vec3(1.0, 0.97, 0.93) * 5.2 * panel(q.zy, vec2(0.9, 2.5), vec2(0.72, 1.7), 0.10);
	}
	if (d.x > 0.01) {
		vec3 q = p + d * ((3.2 - p.x) / d.x);
		light += vec3(1.0, 0.98, 0.96) * 3.4 * panel(q.zy, vec2(-0.5, 2.3), vec2(0.22, 1.9), 0.06);
		light += vec3(1.0, 0.94, 0.88) * 1.1 * panel(q.zy, vec2(1.7, 2.1), vec2(0.5, 1.3), 0.25);
	}
	if (d.y > 0.01) {
		vec3 q = p + d * ((5.2 - p.y) / d.y);
		light += vec3(1.0) * 2.6 * panel(q.xz, vec2(0.0, -0.8), vec2(1.7, 0.8), 0.35);
	}
	return room + light;
}
vec3 gForward, gRight, gUp;
float gDepth;
vec3 surroundings(vec3 p, vec3 d) {
	float behind = -d.z;
	vec3 side = studio(p, d);
	if (behind < 0.02) return side;
	vec3 q = p + d * ((p.z + 1.3) / behind);
	vec3 v = q - EYE;
	float depth = dot(v, gForward);
	vec2 px = uFraming.xy + vec2(dot(v, gRight), dot(v, gUp)) / depth * gDepth * uFraming.z;
	vec2 uv = px / uResolution;
	// Un rayon très dévié sort du fond éclairé : c'est ce qui dessine les bords sombres du verre.
	float away = smoothstep(0.30, 1.15, length(uv - uFraming.xy / uResolution) * 0.9);
	return mix(backdrop(clamp(uv, -0.2, 1.2)), side, away);
}

mat3 gToWorld;
vec3 toWorldPoint(vec3 p) { return gToWorld * (p - PIVOT) + PIVOT; }
vec3 lightFrom(vec3 p, vec3 d) { return surroundings(toWorldPoint(p), gToWorld * d); }

float fresnel(float c, float n1, float n2) {
	float s2 = (n1 / n2) * (n1 / n2) * (1.0 - c * c);
	if (s2 >= 1.0) return 1.0;
	float t = sqrt(1.0 - s2);
	float a = (n1 * c - n2 * t) / (n1 * c + n2 * t);
	float b = (n1 * t - n2 * c) / (n1 * t + n2 * c);
	return 0.5 * (a * a + b * b);
}

// Les larmes : un film qui se rassemble en filets sur la paroi intérieure.
vec3 addLegs(vec3 p, vec3 n, inout vec3 through) {
	float above = dot(p - vec3(0.0, uFill, 0.0), gLiquidUp);
	if (uCoat < 0.01 || uLegs < 0.01 || above < 0.0) return n;
	float angle = atan(p.z, p.x);
	float count = 32.0;
	float cell = floor(angle / 6.28318 * count);
	float seed = hash(cell + 3.0);
	float crest = uCoat * (0.9 + 0.1 * sin(angle * 2.0 + 1.3) * sin(angle * 5.0));
	float tearLength = crest * clamp(uCoatAge * (0.55 - 0.32 * uLegs) * (0.5 + seed), 0.0, 1.0);
	float local = (fract(angle / 6.28318 * count) - 0.3 - 0.4 * hash(cell + 11.0)) * 6.28318 / count;
	float isTear = step(1.0 - 0.75 * uLegs, hash(cell + 27.0));
	float width = mix(0.010, 0.016, uLegs) * (0.8 + 0.5 * seed);
	float span = smoothstep(crest - tearLength - 0.012, crest - tearLength + 0.01, above) * smoothstep(crest + 0.01, crest - 0.02, above);
	float drop = exp(-pow((above - crest + tearLength) / 0.028, 2.0)) * 0.7;
	float w = width * (1.0 + drop);
	float x = local / w;
	float ridge = isTear * span * exp(-x * x * 1.6);
	float band = exp(-pow((above - crest) / 0.011, 2.0));
	vec3 tangent = normalize(vec3(-p.z, 0.0, p.x));
	n = normalize(n + tangent * ridge * x * 0.75 + vec3(0.0, 1.0, 0.0) * band * 0.22 * (above - crest) / 0.011);
	float film = smoothstep(crest, crest - 0.03, above) * 0.10 + ridge * 0.22 + band * 0.08;
	through *= exp(-uAbsorption * film * 0.10);
	return n;
}

bool enterBounds(inout vec3 p, vec3 d) {
	// Cylindre vertical autour du verre et du filet.
	float a = dot(d.xz, d.xz), b = dot(p.xz, d.xz), c = dot(p.xz, p.xz) - 0.53 * 0.53;
	float h = b * b - a * c;
	if (h < 0.0) return false;
	p += d * max(0.0, (-b - sqrt(h)) / a);
	return true;
}

// Le rayon rate le verre : missed demande alors le fond tel quel.
vec3 trace(vec3 p, vec3 d, out bool missed) {
	missed = false;
	vec3 color = vec3(0.0), through = vec3(1.0);
	int medium = AIR;
	if (!enterBounds(p, d)) { missed = true; return vec3(0.0); }
	bool first = true;
	float wineDepth = 0.0;
	for (int event = 0; event < 12; event++) {
		float t = 0.0;
		bool hit = false;
		vec3 q = p;
		vec2 profile = vec2(0.0);
		float wine = 0.0;
		for (int i = 0; i < 72; i++) {
			q = p + d * t;
			profile = profileDistance(q);
			wine = medium == GLASS ? 0.0 : wineBody(q, profile.y);
			float glass = max(profile.x, -profile.y);
			float free = medium == GLASS ? -glass : medium == WINE ? -wine : min(glass, wine);
			if (free < 0.0006) { hit = true; break; }
			t += free * 0.95;
			if (medium == AIR && (dot(q.xz, q.xz) > 0.31 || q.y > 3.6 || q.y < -0.1)) break;
		}
		if (medium == WINE) {
			wineDepth += t;
			float murk = 1.0 - exp(-uHaze * t * 5.0);
			color += through * exp(-uAbsorption * t * 0.35) * uGlow * murk;
			// Un filet si fin serait presque incolore : on en renforce la teinte.
			float density = p.y > uFill + 0.05 && uStream > 0.01 ? 9.0 : 1.0;
			through *= exp(-uAbsorption * t * density) * (1.0 - murk * 0.85);
		} else if (medium == GLASS) {
			through *= exp(-vec3(0.55, 0.38, 0.42) * t);
		}
		if (!hit) { missed = event == 0; break; }

		float n1 = medium == GLASS ? IOR_GLASS : medium == WINE ? IOR_WINE : 1.0;
		float glass = max(profile.x, -profile.y);
		if (medium == GLASS) wine = wineBody(q, profile.y);
		int next;
		vec3 n;
		bool touchesLiquid = false;
		bool touchesInside = false;
		vec4 normals = texture(uNormals, profileUv(vec2(length(q.xz), q.y)));
		if (medium == AIR) {
			next = glass < wine ? GLASS : WINE;
			touchesLiquid = next == WINE;
			touchesInside = -profile.y > profile.x;
		} else if (medium == GLASS) {
			touchesInside = -profile.y > profile.x;
			next = touchesInside && wine < 0.002 ? WINE : AIR;
		} else {
			// Au-dessus du buvant, le filet ne touche plus que l'air.
			touchesInside = profile.y > -0.0012 && q.y < 2.3;
			next = touchesInside ? GLASS : AIR;
			touchesLiquid = !touchesInside;
		}
		if (touchesLiquid) n = wineNormal(q, profile.y);
		else {
			n = revolve(touchesInside ? normals.zw : normals.xy, q);
			if (touchesInside && medium != WINE && next != WINE) n = addLegs(q, n, through);
		}
		float n2 = next == GLASS ? IOR_GLASS : next == WINE ? IOR_WINE : 1.0;
		if (dot(n, d) > 0.0) n = -n;
		float c = min(1.0, -dot(n, d));
		float mirror = fresnel(c, n1, n2);
		vec3 bounced = reflect(d, n);
		if (mirror > 0.999) {
			d = bounced;
			p = q + n * 0.0012;
			through *= 0.96;
			continue;
		}
		// Au-delà de la première paroi, les reflets sont en partie masqués par le verre lui-même.
		color += through * mirror * lightFrom(q, bounced) * (first ? 1.0 : 0.62);
		first = false;
		through *= 1.0 - mirror;
		d = normalize(refract(d, n, n1 / n2));
		p = q - n * 0.0012;
		medium = next;
		if (max(through.r, max(through.g, through.b)) < 0.008) break;
		// Sorti par l'extérieur en s'éloignant de l'axe : plus rien à rencontrer.
		if (medium == AIR && !touchesInside && !touchesLiquid && dot(q.xz, d.xz) > 0.0 && q.y > 0.95) break;
	}
	vec3 beyond = lightFrom(p, d);
	// Sur un fond coloré, le vin est éclairé par derrière d'une lumière neutre : un blanc reste doré sur le bordeaux.
	// Un film ou un filet, trop minces, laissent voir le fond.
	beyond = mix(beyond, vec3(0.92, 0.87, 0.79), 0.88 * uDark * smoothstep(0.03, 0.30, wineDepth));
	return color + through * beyond;
}

vec3 display(vec3 c) {
	// Fidèle jusqu'à 0,75, puis les hautes lumières s'écrasent en douceur.
	vec3 over = max(c - 0.75, 0.0);
	c = min(c, 0.75) + 0.25 * (1.0 - exp(-over / 0.25));
	return mix(12.92 * c, 1.055 * pow(max(c, 1e-5), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

void main() {
	gForward = normalize(vec3(0.0, 1.5, 0.0) - EYE);
	gRight = vec3(1.0, 0.0, 0.0);
	gUp = cross(gRight, gForward);
	gDepth = length(vec3(0.0, 1.5, 0.0) - EYE);
	float s = sin(uTilt), k = cos(uTilt);
	gToWorld = mat3(k, s, 0.0, -s, k, 0.0, 0.0, 0.0, 1.0);
	mat3 toLocal = transpose(gToWorld);
	gLiquidUp = toLocal * normalize(vec3(sin(uSlosh.x), 1.0, sin(uSlosh.y)));
	gStreamAxis = vec3(0.05, 0.0, 0.0);
	gWorldUp = toLocal * vec3(0.0, 1.0, 0.0);
	vec3 eye = toLocal * (EYE - PIVOT) + PIVOT;

	vec3 total = vec3(0.0);
	for (int i = 0; i < uSamples; i++) {
		vec2 jitter = uSamples == 1 ? vec2(0.0) : fract(vec2(0.7549, 0.5698) * float(i + 1)) - 0.5;
		vec2 px = gl_FragCoord.xy + jitter;
		vec2 plane = (px - uFraming.xy) / uFraming.z / gDepth;
		vec3 ray = normalize(gForward + gRight * plane.x + gUp * plane.y);
		vec3 start = eye;
		vec3 local = toLocal * ray;
		bool missed;
		vec3 sampleColor = trace(start, local, missed);
		if (missed) sampleColor = backdrop(px / uResolution);
		total += display(sampleColor);
	}
	float grain = (hash(dot(gl_FragCoord.xy, vec2(0.0671, 0.1131))) - 0.5) / 255.0;
	fragColor = vec4(total / float(uSamples) + grain, 1.0);
}`;
