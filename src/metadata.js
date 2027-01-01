import { serviceNames } from './service-pages.js'
import { services } from './content.js'
export const origin = 'https://kodbilalweb.ru'
export const icons = `<link rel="icon" href="favicon.ico" sizes="16x16 32x32 48x48">
<link rel="icon" href="assets/favicon-32.png" sizes="32x32" type="image/png">
<link rel="icon" href="assets/favicon-48.png" sizes="48x48" type="image/png">
<link rel="icon" href="assets/favicon-96.png" sizes="96x96" type="image/png">
<link rel="icon" href="favicon.svg" type="image/svg+xml" sizes="any">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png" sizes="180x180">`
export function structured(file, title, description, projects) {
  const home = file === 'index.html',
    gallery = file === 'portfolio.html',
    work = projects.find((p) => file === p.id + '.html')
  const url = origin + '/' + (home ? '' : file)
  const studio = { '@id': origin + '/#studio' },
    site = { '@id': origin + '/#website' }
  /** @type {Array<{'@type':string} & Record<string, unknown>>} */
  const graph = [
    {
      '@type': 'Organization',
      ...studio,
      name: 'KodBilalWeb',
      url: origin + '/',
      logo: origin + '/assets/apple-touch-icon.png',
      telephone: '+79207619963',
      sameAs: ['https://t.me/kodbilalweb'],
    },
    {
      '@type': 'WebSite',
      ...site,
      name: 'KodBilalWeb',
      url: origin + '/',
      publisher: studio,
      inLanguage: 'ru-RU',
    },
    {
      '@type': gallery ? 'CollectionPage' : 'WebPage',
      '@id': url + '#page',
      url,
      name: title,
      description,
      isPartOf: site,
      inLanguage: 'ru-RU',
      about: studio,
    },
  ]
  if (home)
    graph.push({
      '@type': 'Service',
      provider: studio,
      name: 'Создание сайтов для бизнеса',
      offers: {
        '@type': 'Offer',
        priceSpecification: { '@type': 'PriceSpecification', minPrice: 10000, priceCurrency: 'RUB' },
      },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Услуги студии',
        itemListElement: services.map(([name, description]) => ({
          '@type': 'Service',
          name,
          description,
        })),
      },
    })
  const serviceName = serviceNames.get(file)
  if (serviceName) {
    graph.push({
      '@type': 'Service',
      '@id': url + '#service',
      name: serviceName,
      serviceType: serviceName,
      url,
      description,
      provider: studio,
      mainEntityOfPage: url + '#page',
      ...(file === 'sites.html'
        ? {
            offers: {
              '@type': 'Offer',
              priceSpecification: {
                '@type': 'PriceSpecification',
                minPrice: 10000,
                priceCurrency: 'RUB',
              },
            },
          }
        : {}),
    })
  }
  if (gallery)
    graph.push({
      '@type': 'ItemList',
      itemListElement: projects.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: p.title,
        url: origin + '/' + p.id + '.html',
      })),
    })
  if (work)
    graph.push({
      '@type': 'CreativeWork',
      name: work.title,
      creator: studio,
      description: work.result,
      genre: work.kind,
      url,
      mainEntityOfPage: url,
      image: origin + '/assets/' + work.id + '.webp',
    })
  if (!home) {
    const crumbs = [
      ['Главная', origin + '/'],
      ...(work ? [['Портфолио', origin + '/portfolio.html']] : []),
      [serviceName || work?.title || (gallery ? 'Портфолио' : 'Политика конфиденциальности'), url],
    ]
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map(([name, item], i) => ({
        '@type': 'ListItem',
        name,
        item,
        position: i + 1,
      })),
    })
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c')
}
