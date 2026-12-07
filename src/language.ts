// The editor's language: markdown (GFM + sub/sup/emoji, lazy code-block
// languages) wrapped so a leading `---` YAML block parses as front matter
// instead of a divider + setext heading.
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { languages } from '@codemirror/language-data'
import { yamlFrontmatter } from '@codemirror/lang-yaml'

export const md = markdown({ base: markdownLanguage, codeLanguages: languages })
export const language = yamlFrontmatter({ content: md })
