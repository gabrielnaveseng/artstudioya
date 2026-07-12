import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'

const ROUTE_TO_PAGE: Record<string, string> = {
  '/': 'home',
  '/manifesto': 'manifesto',
  '/collection': 'collection',
  '/atelier': 'atelier',
  '/contact': 'contact',
}

function setMetaName(name: string, content: string): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute('name', name)
    document.head.appendChild(el)
  }
  el.content = content
}

function setMetaProperty(property: string, content: string): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute('property', property)
    document.head.appendChild(el)
  }
  el.content = content
}

export function useSeoMeta(): void {
  const { t, i18n } = useTranslation()
  const location = useLocation()

  useEffect(() => {
    const pathname = location.pathname.replace(/\/$/, '') || '/'
    const page = ROUTE_TO_PAGE[pathname] ?? 'home'

    const title = t(`seo.${page}.title`)
    const description = t(`seo.${page}.description`)
    const url = window.location.href

    document.title = title

    setMetaName('description', description)

    setMetaProperty('og:title', title)
    setMetaProperty('og:description', description)
    setMetaProperty('og:url', url)
    setMetaProperty('og:site_name', t('seo.siteName'))
    setMetaProperty('og:type', 'website')

    setMetaName('twitter:card', 'summary')
    setMetaName('twitter:title', title)
    setMetaName('twitter:description', description)
  }, [location.pathname, i18n.language, t])
}
