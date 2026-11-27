// Shared stand-in for `next/font/google`, registered in `test/setup.ts`. The
// real loader only works inside the Next.js compiler.
function font() {
	return { className: "test-font", variable: "test-font-variable", style: { fontFamily: "serif" } };
}

export const nextFontGoogleMock = {
	Amiri: font,
	Aref_Ruqaa: font,
	Cormorant_Garamond: font,
	Galada: font,
	Noto_Serif_Bengali: font
};
