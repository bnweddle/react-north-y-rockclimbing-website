# React + Vite

Route cards use `color_value` for their text color and load `font_path` from
the public Supabase Storage bucket named `Fonts`. Store `font_path` as the
object path relative to that bucket. Choose text colors that contrast with the
card background. If a font cannot be loaded, the browser uses its default font
and the error is logged to the console.

The app's main destinations are **Home** (`index.html`), **Routes**
(`routes.html`), **Classes** (`classes.html`), and **Contact Us**
(`contact.html`). Past routes are at `routes/past.html` and linked from the
Routes page. The Contact Us QR code can be scanned or clicked to open the
contact form.

The pages use the existing Supabase client. Ensure the existing `routes` table
has a `date_to_remove` column; null values are active and populated values are
shown under Past Routes. Apply the schema and row-level
security SQL in [plan.md](./plan.md) before expecting Classes or Home News to
load. The browser only reads these tables; manage class schedules and News
through authorized Supabase Dashboard access. FAQ questions are displayed
without answers until gym-approved responses are provided.

## Siemens PLC deployment

1. Run `npm run build` in the app folder.
2. In TIA Portal, select `dist` as the HTML source directory for the user-defined
   web pages. Keep the `assets` and `routes` directories and the logo files
   alongside `index.html`. Generate the web blocks and download them to the CPU.
3. Open the configured start page (for example,
   `https://<plc-address>/awp/react/index.html`) and test Home, Routes, Past
   Routes, Classes, and Contact Us. The build uses relative paths and does not hard-code
   the application name.
4. If a resource fails, use the browser's Network tab to check the full URL
   and HTTP status of an individual JavaScript, CSS, or logo file. Confirm
   that the file is in `dist` and included in the generated blocks. If a file
   loads but the browser rejects it, check the response content type.

## Installing Bottom Navigation

In the `my-app` folder, set `SHADCNIO_TOKEN` in `.env` using your token from the [shadcn.io account page](https://www.shadcn.io/dashboard/account). Create `.env` if it is missing; Git ignores it.

```powershell
npx shadcn@latest add @shadcnio/bottom-navigation
```

## Vite plugins

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
