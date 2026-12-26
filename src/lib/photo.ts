const maxSide = 900;

/** Réduit une photo pour qu'elle tienne dans le carnet. Lève une erreur si le fichier n'est pas une image. */
export async function shrinkPhoto(file: File): Promise<string> {
	const url = URL.createObjectURL(file);
	try {
		// Une balise image applique l'orientation de l'appareil photo.
		const image = new Image();
		image.src = url;
		await image.decode();
		const ratio = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
		const canvas = document.createElement('canvas');
		canvas.width = Math.round(image.naturalWidth * ratio);
		canvas.height = Math.round(image.naturalHeight * ratio);
		const surface = canvas.getContext('2d');
		if (!surface) throw new Error('Surface de dessin indisponible');
		surface.fillStyle = '#fff';
		surface.fillRect(0, 0, canvas.width, canvas.height);
		surface.drawImage(image, 0, 0, canvas.width, canvas.height);
		return canvas.toDataURL('image/jpeg', 0.82);
	} finally {
		URL.revokeObjectURL(url);
	}
}
