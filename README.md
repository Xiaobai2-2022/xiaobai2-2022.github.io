# Zhifan Li

Open [index.html](index.html) in a browser. The single-page portfolio works offline, with no build step. All links to project explanations and demos stay on the page. The source links open GitHub.

- Edit the introduction, project explanations, and bio in `index.html`.
- `styles.css` controls the shared theme, hero, navigation, and About section. `projects/projects.css` sets the chapter margins, full-screen layouts, and walkthrough styles.
- `theme.js` remembers the day or night theme in the browser and sets the footer year. `site.js` tracks the current topic, controls the compact topic menu, and animates the covers and sections as you scroll. Reduced motion disables these effects.
- Keep the `projects` and `assets` folders next to `index.html`. The assets include the Geist font and its license.

The proposed GitHub Pages repository name is `xiaobai2-2022.github.io`. The site files are ready for the repository root.

## Project showcase

The sticky navigation jumps to each project or directly to [About me](index.html#about). Each topic fills the space below the navigation and can grow on shorter screens. The whole page scrolls normally. When adding a topic, keep its link in `.topics` and its matching `.panel` in the same order.

| Project | Details | Interactive example |
| --- | --- | --- |
| [Snowflake](index.html#snow) · graduate research in progress | [Serving workload](index.html#problem), [measurements](index.html#measurement), and [programming education](index.html#education) | [Follow an inference request](index.html#snow-trace) |
| [SCode](index.html#scode) | [Assembler and virtual machine](index.html#scode-details) | [Step through an addition program](index.html#scode-vm) |

The [Snowflake](https://github.com/Xiaobai2-2022/snowflake) walkthrough in `projects/snowflake/inference.js` uses sample messages and makes no model calls. It opens on **Tool call**. Selecting **Direct answer**, **Tool call**, or **Invalid output** always restarts at Step 1 with the same input. The [mixed workload experiment](index.html#limits) is a proposal for future research.

The [SCode](https://github.com/Xiaobai2-2022/scode/tree/svm_prod_1) example in `projects/scode/execution.js` simulates the four instructions in [sum.sca](projects/scode/sum.sca). The default download uses the source listing in the article. The simulator's Save link exports the current input values. If you edit the example, update the source listing, the downloadable file, and the simulator together.
