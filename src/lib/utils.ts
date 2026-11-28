import { createCn } from "cn/config";

// Class merging that knows the theme's own font sizes (text-small, text-body
// in globals.css). Without this, merging treats them as text colours and drops
// a colour such as text-primary-foreground from the same element.
export const cn = createCn({
	extend: { classGroups: { "font-size": [{ text: ["small", "body"] }] } }
});
