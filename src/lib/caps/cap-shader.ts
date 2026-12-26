export const vertexShader = `#version 300 es
in vec2 position;
out vec2 at;
void main() { at = position; gl_Position = vec4(position, 0.0, 1.0); }`;

/**
 * Une plaque de muselet en tôle frappée, laquée, suivie par lancer de rayon dans son champ de hauteur.
 * uTurn passe du repère de la capsule à celui de l'écran.
 */
export const fragmentShader = `#version 300 es
precision highp float;
in vec2 at;
out vec4 color;
uniform sampler2D uRelief;
uniform mat3 uTurn;
uniform vec3 uMetal;
uniform vec3 uLacquer;
uniform float uIsStruck;
uniform float uLight;
uniform float uPixel;
const float thickness = 0.035;
const float zoom = 1.3;

vec2 reliefAt(vec2 p) { return texture(uRelief, vec2(p.x, -p.y) * 0.5 + 0.5).rg; }

float heightAt(vec2 p) {
	float r = length(p);
	float z = 0.1 * (1.0 - r * r);
	z += 0.02 * smoothstep(0.035, 0.0, abs(r - 0.8));
	float skirt = smoothstep(0.82, 1.02, r);
	z -= 0.34 * skirt * skirt;
	// Les quatre creux où passe le fil de fer du muselet.
	float quarter = mod(atan(p.y, p.x), 1.5707963) - 0.7853982;
	z -= 0.13 * exp(-quarter * quarter / 0.012) * smoothstep(0.8, 1.0, r);
	return z + 0.042 * reliefAt(p).r * step(r, 0.79);
}

float sheet(vec3 p) {
	float r = length(p.xy);
	return max((abs(p.z - heightAt(p.xy) + thickness * 0.5) - thickness * 0.5) * 0.42, r - 1.0);
}

/** Un studio photo : une grande boîte à lumière, un liseré, une table chaude. */
vec3 studio(vec3 d, float blur) {
	float c = cos(uLight), s = sin(uLight);
	d = vec3(c * d.x - s * d.z, d.y, s * d.x + c * d.z);
	vec3 light = mix(vec3(0.05, 0.025, 0.02), vec3(0.34, 0.31, 0.3), smoothstep(-0.9, 0.9, d.y + d.z * 0.35));
	vec2 key = d.xy - vec2(-0.42, 0.52);
	float box = smoothstep(0.34 + blur, 0.3 - blur, abs(key.x + key.y * 0.35)) * smoothstep(0.3 + blur, 0.26 - blur, abs(key.y));
	light += vec3(2.5, 2.4, 2.25) * box * step(0.0, d.z + 0.3);
	float strip = smoothstep(0.09 + blur, 0.05 - blur * 0.5, abs(d.x - 0.72)) * smoothstep(0.8, 0.3, abs(d.y));
	light += vec3(1.5, 1.2, 1.0) * strip;
	light += vec3(0.75, 0.3, 0.2) * smoothstep(0.35 + blur, 0.0, abs(d.y + 0.62)) * 0.55;
	return light;
}
float grain(vec2 p) { return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
	vec2 p = at * zoom;
	vec3 origin = vec3(p, 3.0) * uTurn;
	vec3 ray = vec3(0.0, 0.0, -1.0) * uTurn;
	// La capsule tient dans une sphère : on commence à son entrée.
	float along = -dot(origin, ray);
	float reach = 1.14 - dot(origin + ray * along, origin + ray * along);
	float shadow = 0.62 * smoothstep(1.22, 0.72, length(p - vec2(0.02, -0.12)));
	color = vec4(0.0, 0.0, 0.0, shadow);
	if (reach <= 0.0) return;
	float t = along - sqrt(reach), last = along + sqrt(reach), nearest = 1.0;
	bool isHit = false;
	vec3 point;
	for (int i = 0; i < 90; i++) {
		point = origin + ray * t;
		float d = sheet(point);
		nearest = min(nearest, d);
		if (d < 0.0012) { isHit = true; break; }
		t += max(d, 0.0012);
		if (t > last) break;
	}
	float cover = isHit ? 1.0 : clamp(1.0 - nearest / uPixel, 0.0, 1.0);
	if (cover <= 0.0) return;

	float r = length(point.xy);
	vec2 e = vec2(0.0045, 0.0);
	vec3 normal = normalize(vec3(
		heightAt(point.xy - e.xy) - heightAt(point.xy + e.xy),
		heightAt(point.xy - e.yx) - heightAt(point.xy + e.yx),
		2.0 * e.x));
	bool isBack = point.z < heightAt(point.xy) - thickness * 0.5;
	if (isBack) normal = -normal;
	if (r > 0.992) normal = normalize(vec3(point.xy, 0.15));
	float isLacquered = isBack || r > 0.955 ? 0.0 : (1.0 - smoothstep(0.3, 0.6, reliefAt(point.xy).g * step(r, 0.79))) * uIsStruck;
	normal = normalize(normal + (grain(point.xy * 260.0) - 0.5) * 0.02 * (1.0 - isLacquered));
	vec3 n = uTurn * normal;
	vec3 mirror = reflect(vec3(0.0, 0.0, -1.0), n);
	float facing = clamp(n.z, 0.0, 1.0);

	float blur = uIsStruck > 0.5 ? 0.05 : 0.3;
	vec3 metal = studio(mirror, blur) * mix(uMetal, vec3(1.0), 0.8 * pow(1.0 - facing, 5.0));
	float diffuse = 0.42 + 0.75 * max(0.0, dot(n, normalize(vec3(-0.45, 0.6, 0.75))));
	float gloss = 0.075 + 0.7 * pow(1.0 - facing, 5.0);
	vec3 lacquer = uLacquer * diffuse + studio(mirror, 0.03) * gloss * 1.7;
	vec3 shade = mix(metal, lacquer, isLacquered);
	// Le relief retient un peu d'ombre à son pied.
	vec2 around = vec2(0.03, 0.0);
	float foot = reliefAt(point.xy + around.xy).r + reliefAt(point.xy - around.xy).r + reliefAt(point.xy + around.yx).r + reliefAt(point.xy - around.yx).r;
	if (r < 0.8) shade *= 1.0 - 0.32 * clamp(foot * 0.25 - reliefAt(point.xy).r + 0.12, 0.0, 1.0);
	if (uIsStruck < 0.5) shade = shade * 0.36;
	shade = pow(shade / (1.0 + shade * 0.22), vec3(0.4545));
	color = vec4(shade * cover, cover + shadow * (1.0 - cover));
}`;
