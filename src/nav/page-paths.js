const pages = {
  '/': 'index.html',
  '/routes': 'routes.html',
  '/routes/past': 'routes/past.html',
  '/classes': 'classes.html',
  '/contact': 'contact.html',
}

export function pageLocation(pathname) {
  for (const [page, file] of Object.entries(pages)) {
    if (pathname.endsWith(`/${file}`)) {
      return { page, base: pathname.slice(0, -file.length) }
    }
  }
  if (pathname.endsWith('/')) return { page: '/', base: pathname }
  if (Object.hasOwn(pages, pathname)) return { page: pathname, base: '/' }
  return { page: pathname, base: pathname.slice(0, pathname.lastIndexOf('/') + 1) }
}

export function pageHref(page, pathname = window.location.pathname) {
  return `${pageLocation(pathname).base}${pages[page]}`
}
