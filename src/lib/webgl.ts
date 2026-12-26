export function compileProgram(gl: WebGL2RenderingContext, vertexShader: string, fragmentShader: string): WebGLProgram {
	const program = gl.createProgram();
	for (const [type, source] of [
		[gl.VERTEX_SHADER, vertexShader],
		[gl.FRAGMENT_SHADER, fragmentShader]
	] as const) {
		const shader = gl.createShader(type)!;
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		gl.attachShader(program, shader);
	}
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		const logs = gl.getAttachedShaders(program)?.map((shader) => gl.getShaderInfoLog(shader));
		throw new Error(`Rendu 3D : ${gl.getProgramInfoLog(program)} ${logs?.join(' ')}`);
	}
	return program;
}

/** Sans carte graphique, chaque image prendrait des secondes et figerait l'écran. */
export function isSoftwareRendered(gl: WebGL2RenderingContext): boolean {
	const info = gl.getExtension('WEBGL_debug_renderer_info');
	const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
	return /swiftshader|llvmpipe|software|basic render/i.test(name);
}
