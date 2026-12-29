# AbTher Biotech website

A static, responsive company website built with HTML, CSS, JavaScript and Bootstrap.

## Preview locally

Open a terminal in this project folder and start a local web server:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Visit http://localhost:8000. No package installation or build step is required.

## Project files

- `index.html`: home page
- Other root HTML files: company, platforms, research, team, impact, investors and contact pages
- `css/`: stylesheets
- `js/`: interactions and contact form validation
- `img/` and `video/`: website media
- `robots.txt` and `sitemap.xml`: crawler configuration

The contact form validates entries and opens the visitor's email application with a prefilled message. It does not send or store messages on a server.

## Hosting

Deploy the HTML files and asset folders to a static website host such as Netlify. Keep `index.html` at the root of the published folder. Updates require a new upload or a Git-connected deployment.

Generated reports in `deliverables/` and local configuration files are excluded from Git.

## License

The project includes a customized HTML Codex Labsky template. See `LICENSE.txt` and `READ-ME.txt` for the original template information and license terms.
