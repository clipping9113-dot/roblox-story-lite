// town.mjs — is this an "In this town" story? Those have their own narrator settings; every other video keeps the normal ones.
// Yes when the title or the first spoken line starts with "In this town". "town": true / false in story.json overrides it.
export const isTown = (story) => typeof story.town === 'boolean' ? story.town
  : [story.title, story.lines?.[0]?.say].some((s) => /^\W*in this town\b/i.test((s || '').replace(/\[[^\]]*\]/g, '').trim()));
