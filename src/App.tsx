import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Flame, Menu, MessageCircle, Minus, Plus, ShieldCheck, ShoppingBag, Trash2, X } from 'lucide-react'
import { categories, products, type Product } from './data/menu'
import heroBurger from './assets/hero-cheeseburger-triplo.png'
import rusticBurger from './assets/hamburguer-rustico.png'

const links = {
  whatsapp: '5532998474673',
}

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const favoriteNames = ['Triplo Cheese', 'Monster Bacon', 'Double Melt']
const menuAnchors = [
  { id: 'novidades', label: 'Novidades' },
  { id: 'chedar', label: 'Cheddar' },
  { id: 'pao-com-carne', label: 'Pão com Carne' },
  { id: 'burguers', label: 'Burguers' },
  { id: 'sobremesas', label: 'Sobremesas' },
  { id: 'bebidas', label: 'Bebidas' },
  { id: 'molhos', label: 'Molhos' },
] as const
type OrderItem = Product & { id: string; quantity: number; notes: string }
type PaymentMethod = 'Cartão' | 'Pix' | 'Dinheiro'

declare global {
  interface Window { dataLayer?: Array<Record<string, unknown>> }
}

function track(event: string, detail: Record<string, unknown> = {}) {
  window.dataLayer?.push({ event, ...detail })
  window.dispatchEvent(new CustomEvent('will:conversion', { detail: { event, ...detail } }))
}

const ORDER_HASHES = new Set(['#/pedido', '#seu-pedido'])

function isOrderHash(hash: string) {
  const normalized = hash.replace(/\/+$/, '')
  return ORDER_HASHES.has(normalized) || normalized.startsWith('#cardapio-')
}

function isOrderRoute() {
  return isOrderHash(window.location.hash) || window.location.pathname.replace(/\/+$/, '').endsWith('/pedido')
}

function getBasePath() {
  return window.location.pathname.replace(/\/pedido\/?$/, '/') || '/'
}

function scrollToTarget(sectionId?: string) {
  if (!sectionId || sectionId === 'inicio') {
    window.scrollTo({ top: 0, left: 0, behavior: sectionId ? 'smooth' : 'auto' })
    return
  }
  document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' })
}

function navigateToOrder() {
  const targetUrl = `${getBasePath()}#/pedido`
  if (window.location.hash !== '#/pedido' || window.location.pathname.replace(/\/+$/, '').endsWith('/pedido')) {
    history.pushState(null, '', targetUrl)
  }
  window.dispatchEvent(new CustomEvent('will:navigate', { detail: { orderPage: true } }))
}

function navigateToHome(sectionId?: string) {
  const basePath = getBasePath()
  const targetUrl = sectionId ? `${basePath}#${sectionId}` : basePath
  history.pushState(null, '', targetUrl)
  window.dispatchEvent(new CustomEvent('will:navigate', { detail: { orderPage: false, sectionId } }))
}

function OrderLink({ event, className = 'button', children, product, onNavigate }: { event: string; className?: string; children: React.ReactNode; product?: string; onNavigate?: () => void }) {
  return <a className={className} href="#/pedido" data-conversion-event={event} onClick={clickEvent => {
    clickEvent.preventDefault()
    track(event, product ? { product } : {})
    onNavigate?.()
    navigateToOrder()
  }}>{children}</a>
}

function Brand({ onNavigate }: { onNavigate?: () => void }) {
  return <a className="brand" href="#inicio" aria-label="Will Sanduíches — início" onClick={clickEvent => {
    clickEvent.preventDefault()
    onNavigate?.()
    navigateToHome('inicio')
  }}><span>W</span><strong>Will<small>Sanduíches</small></strong></a>
}

function Header({ orderPage = false }: { orderPage?: boolean }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 30)
    const close = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      toggleRef.current?.focus()
    }
    const closeAtDesktop = () => window.innerWidth >= 1024 && setOpen(false)
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('keydown', close)
    window.addEventListener('resize', closeAtDesktop)
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('keydown', close); window.removeEventListener('resize', closeAtDesktop) }
  }, [])
  return <header className={`site-header${scrolled || orderPage ? ' is-scrolled' : ''}`}>
    <div className="container nav-wrap">
      <Brand onNavigate={() => setOpen(false)} />
      <button ref={toggleRef} type="button" className="menu-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="main-nav" aria-label={open ? 'Fechar menu' : 'Abrir menu'}>{open ? <X /> : <Menu />}</button>
      <nav id="main-nav" className={open ? 'nav open' : 'nav'} aria-label="Navegação principal">
        <a href="#inicio" onClick={event => { event.preventDefault(); setOpen(false); navigateToHome('inicio') }}>Início</a>
        <a href="#favoritos" onClick={event => { event.preventDefault(); setOpen(false); navigateToHome('favoritos') }}>Favoritos</a>
        <a href="#/pedido" onClick={event => { event.preventDefault(); setOpen(false); navigateToOrder() }}>Pedidos</a>
        <a href="#sobre" onClick={event => { event.preventDefault(); setOpen(false); navigateToHome('sobre') }}>Sobre</a>
        <OrderLink event="order_click_header" className="button button-small" onNavigate={() => setOpen(false)}>Pedir agora <ArrowRight size={17} /></OrderLink>
      </nav>
    </div>
  </header>
}

function Hero() {
  return <section id="inicio" className="hero">
    <div className="hero-word" aria-hidden="true">WILL</div>
    <div className="container hero-grid">
      <div className="hero-copy">
        <h1>Não é só<br /><em><span>um</span>{' '}<span>hambúrguer.</span></em></h1>
        <p>É artesanal. É feito na hora. É do jeito que tem que ser.</p>
        <div className="hero-actions"><OrderLink event="delivery_click_hero"><span className="desktop-label">Pedir agora</span><span className="mobile-label">Fazer pedido</span> <ArrowRight size={18} /></OrderLink><a className="text-link" href="#favoritos"><span className="desktop-label">Conhecer os favoritos</span><span className="mobile-label">Ver cardápio</span></a></div>
        <div className="hero-trust" aria-label="Diferenciais"><span><Flame size={16} /> Feito na hora</span><span><ShieldCheck size={16} /> Pedido concluído no delivery</span></div>
      </div>
      <div className="hero-visual"><img className="hero-product" src={heroBurger} width="1536" height="1024" alt="Hambúrguer artesanal da Will Sanduíches" fetchPriority="high" /></div>
    </div>
  </section>
}

function Favorites() {
  const favorites = useMemo(() => favoriteNames.map(name => products.find(product => product.name === name)).filter(Boolean), [])
  return <section id="favoritos" className="favorites section"><div className="container">
    <div className="section-intro"><h2>Os favoritos<br /><em>da casa.</em></h2><p>Três escolhas reais para conhecer o cardápio da Will antes de seguir para o delivery.</p></div>
    <div className="favorite-list">{favorites.map((product, index) => product && <article className="favorite-item" key={product.name}>
      <div className={`favorite-media media-${index}`}><div className="photo-pending" aria-label={`Fotografia de ${product.name} ainda não fornecida`}><span>W</span><small>Foto oficial em breve</small></div></div>
      <div className="favorite-copy"><p>{product.category}</p><h3>{product.name}</h3><div className="favorite-description">{product.description}</div><strong>{money.format(product.price)}</strong><OrderLink event="order_click_product" className="text-link" product={product.name}>Adicionar ao pedido <ArrowRight size={15} /></OrderLink></div>
    </article>)}</div>
  </div></section>
}

function MenuCatalog({ items, onAdd }: { items: OrderItem[]; onAdd: (name: string) => void }) {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  return <div className="menu-catalog">
    <div className="menu-bar">
      <nav className="menu-nav" aria-label="Categorias do cardápio">
        {categories.map((category, index) => <a key={category} href={`#cardapio-${menuAnchors[index].id}`} onClick={event => { event.preventDefault(); scrollToTarget(`cardapio-${menuAnchors[index].id}`) }}>{menuAnchors[index].label}</a>)}
      </nav>
      <a className="menu-cart-jump" href="#seu-pedido" onClick={event => { event.preventDefault(); scrollToTarget('seu-pedido') }} aria-label={`Ir para seu pedido: ${totalItems} ${totalItems === 1 ? 'item' : 'itens'}, total ${money.format(total)}`}><ShoppingBag size={16} /><span>{totalItems} {totalItems === 1 ? 'item' : 'itens'}</span><strong>{money.format(total)}</strong></a>
    </div>
    {categories.map((category, index) => {
      const categoryProducts = products.filter(product => product.category === category)
      return <section className="menu-category" id={`cardapio-${menuAnchors[index].id}`} key={category} aria-labelledby={`cardapio-title-${index}`}>
        <div className="menu-category-head"><h3 id={`cardapio-title-${index}`}>{category}</h3><span>{categoryProducts.length} {categoryProducts.length === 1 ? 'item' : 'itens'}</span></div>
        <div className="menu-grid">{categoryProducts.map(product => {
          const inCart = items.reduce((sum, item) => sum + (item.name === product.name ? item.quantity : 0), 0)
          return <article className="menu-card" key={product.name}>
            <h4>{product.name}</h4>
            {product.description && <p>{product.description}</p>}
            <div className="menu-card-foot"><strong>{money.format(product.price)}</strong><button type="button" className="menu-add" onClick={() => onAdd(product.name)} aria-label={`Adicionar ${product.name} ao pedido${inCart ? `, ${inCart} já no pedido` : ''}`}>{inCart > 0 && <span className="menu-add-count" aria-hidden="true">{inCart}</span>}<Plus size={16} /> Adicionar</button></div>
          </article>
        })}</div>
      </section>
    })}
  </div>
}

function OrderSection() {
  const [items, setItems] = useState<OrderItem[]>([])
  const [customerName, setCustomerName] = useState('')
  const [fulfillment, setFulfillment] = useState<'Entrega' | 'Retirada'>('Entrega')
  const [cep, setCep] = useState('')
  const [street, setStreet] = useState('')
  const [houseNumber, setHouseNumber] = useState('')
  const [complement, setComplement] = useState('')
  const [payment, setPayment] = useState<PaymentMethod>('Cartão')
  const [needsChange, setNeedsChange] = useState(false)
  const [changeFor, setChangeFor] = useState('')
  const [generalNotes, setGeneralNotes] = useState('')
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const formatCep = (value: string) => value.replace(/\D/g, '').slice(0, 8).replace(/^(\d{5})(\d)/, '$1-$2')
  const parseChange = (value: string) => {
    const cleaned = value.replace(/[^\d.,]/g, '')
    return Number(cleaned.includes(',') ? cleaned.replace(/\./g, '').replace(',', '.') : cleaned)
  }
  const choosePayment = (method: PaymentMethod) => {
    setPayment(method)
    if (method !== 'Dinheiro') { setNeedsChange(false); setChangeFor('') }
  }

  const addProduct = (name: string) => {
    const product = products.find(item => item.name === name)
    if (!product) return
    setItems(current => {
      const existing = current.find(item => item.name === product.name)
      if (existing) return current.map(item => item.name === product.name ? { ...item, quantity: item.quantity + 1 } : item)
      return [...current, { ...product, id: `${product.name}-${Date.now()}`, quantity: 1, notes: '' }]
    })
    track('order_add_item', { product: product.name })
  }
  const updateItem = (id: string, changes: Partial<OrderItem>) => setItems(current => current.map(item => item.id === id ? { ...item, ...changes } : item))
  const changeQuantity = (id: string, value: number) => setItems(current => current.flatMap(item => item.id !== id ? [item] : value > 0 ? [{ ...item, quantity: value }] : []))
  const sendWhatsApp = () => {
    if (!items.length) return
    if (!customerName.trim()) { document.getElementById('order-name')?.focus(); return }
    if (fulfillment === 'Entrega') {
      if (cep.replace(/\D/g, '').length !== 8) { document.getElementById('order-cep')?.focus(); return }
      if (!street.trim()) { document.getElementById('order-street')?.focus(); return }
      if (!houseNumber.trim()) { document.getElementById('order-number')?.focus(); return }
    }
    const changeValue = parseChange(changeFor)
    if (payment === 'Dinheiro' && needsChange && (!changeFor.trim() || !Number.isFinite(changeValue) || changeValue <= 0)) { document.getElementById('order-change')?.focus(); return }
    const lines = items.map((item, index) => [
      `${index + 1}. ${item.quantity}x ${item.name} — ${money.format(item.price * item.quantity)}`,
      `   Especificação: ${item.description || 'Conforme cardápio.'}`,
      item.notes.trim() ? `   Observação: ${item.notes.trim()}` : '',
    ].filter(Boolean).join('\n'))
    const message = [
      'Olá, Will Sanduíches! Quero fazer um pedido:',
      '', ...lines, '', `Total dos itens: ${money.format(total)}`,
      `Tipo: ${fulfillment}`,
      `Cliente: ${customerName.trim()}`,
      fulfillment === 'Entrega' ? `Endereço: CEP ${cep.trim()} · ${street.trim()}, ${houseNumber.trim()}${complement.trim() ? ` · ${complement.trim()}` : ''}` : '',
      `Pagamento: ${payment}`,
      payment === 'Dinheiro' && needsChange ? `Troco para: ${money.format(changeValue)}` : '',
      generalNotes.trim() ? `Observações gerais: ${generalNotes.trim()}` : '',
    ].filter(Boolean).join('\n')
    track('whatsapp_order_sent', { items: items.length, total, fulfillment, payment })
    window.open(`https://wa.me/${links.whatsapp}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
  }

  return <section id="pedido" className="order-section section"><div className="container">
    <div className="section-intro"><h2>Monte seu<br /><em>pedido.</em></h2><p>Explore o cardápio, escolha seus itens e envie o pedido completo direto para a equipe pelo WhatsApp.</p></div>
    <div className="order-layout">
      <MenuCatalog items={items} onAdd={addProduct} />
      <div className="order-cart" id="seu-pedido" aria-live="polite"><div className="order-cart-heading"><h3><ShoppingBag size={20} /> Seu pedido</h3><span>{items.reduce((sum, item) => sum + item.quantity, 0)} {items.reduce((sum, item) => sum + item.quantity, 0) === 1 ? 'item' : 'itens'}</span></div>{items.length ? <div className="order-items">{items.map(item => <article className="order-item" key={item.id}><div><h4>{item.name}</h4><p>{item.description || 'Conforme cardápio.'}</p><strong>{money.format(item.price * item.quantity)}</strong></div><div className="order-item-controls"><div className="quantity-control" aria-label={`Quantidade de ${item.name}`}><button type="button" onClick={() => changeQuantity(item.id, item.quantity - 1)} aria-label={`Diminuir ${item.name}`}><Minus size={15} /></button><span>{item.quantity}</span><button type="button" onClick={() => changeQuantity(item.id, item.quantity + 1)} aria-label={`Aumentar ${item.name}`}><Plus size={15} /></button></div><button type="button" className="remove-item" onClick={() => setItems(current => current.filter(product => product.id !== item.id))} aria-label={`Remover ${item.name}`}><Trash2 size={17} /></button></div><label className="item-note"><span>Observação deste item</span><input value={item.notes} onChange={event => updateItem(item.id, { notes: event.target.value })} placeholder="Ex.: sem cebola, ponto da carne..." /></label></article>)}</div> : <p className="order-empty">Seu pedido começa aqui. Escolha um item no cardápio para adicionar à cesta.</p>}<div className="order-total"><span>Total dos itens</span><strong>{money.format(total)}</strong></div></div>
      <form className="order-details" onSubmit={event => { event.preventDefault(); sendWhatsApp() }}>
        <h3>Dados para o pedido</h3>
        <label>Seu nome<input id="order-name" value={customerName} onChange={event => setCustomerName(event.target.value)} required placeholder="Como podemos te chamar?" /></label>
        <fieldset><legend>Como você prefere receber?</legend><label><input type="radio" name="fulfillment" checked={fulfillment === 'Entrega'} onChange={() => setFulfillment('Entrega')} /> Entrega</label><label><input type="radio" name="fulfillment" checked={fulfillment === 'Retirada'} onChange={() => setFulfillment('Retirada')} /> Retirada</label></fieldset>
        {fulfillment === 'Entrega' && <fieldset className="address-fields">
          <legend>Endereço de entrega</legend>
          <label>CEP<input id="order-cep" value={cep} onChange={event => setCep(formatCep(event.target.value))} inputMode="numeric" maxLength={9} required placeholder="00000-000" /></label>
          <label>Rua<input id="order-street" value={street} onChange={event => setStreet(event.target.value)} required placeholder="Rua, avenida..." /></label>
          <div className="address-row">
            <label>Número<input id="order-number" value={houseNumber} onChange={event => setHouseNumber(event.target.value)} required placeholder="Nº" /></label>
            <label>Complemento<input id="order-complement" value={complement} onChange={event => setComplement(event.target.value)} placeholder="Apto, bloco ou referência" /></label>
          </div>
        </fieldset>}
        <fieldset className="payment-fields">
          <legend>Forma de pagamento</legend>
          <div className="payment-options">
            <label><input type="radio" name="payment" checked={payment === 'Cartão'} onChange={() => choosePayment('Cartão')} /> Cartão</label>
            <label><input type="radio" name="payment" checked={payment === 'Pix'} onChange={() => choosePayment('Pix')} /> Pix</label>
            <label><input type="radio" name="payment" checked={payment === 'Dinheiro'} onChange={() => choosePayment('Dinheiro')} /> Dinheiro</label>
          </div>
          {payment === 'Dinheiro' && <>
            <label className="change-check"><input type="checkbox" checked={needsChange} onChange={event => { setNeedsChange(event.target.checked); if (!event.target.checked) setChangeFor('') }} /> Precisa de troco?</label>
            {needsChange && <label>Troco para quanto?<input id="order-change" value={changeFor} onChange={event => setChangeFor(event.target.value)} inputMode="decimal" required placeholder="Ex.: 100,00" /></label>}
          </>}
        </fieldset>
        <label>Observações gerais<textarea value={generalNotes} onChange={event => setGeneralNotes(event.target.value)} placeholder="Ex.: ponto de referência ou preferência geral" /></label>
        <button className="button order-send" type="submit" disabled={!items.length}>Enviar pedido no WhatsApp <MessageCircle size={18} /></button>
        <p>O total é uma referência dos itens escolhidos. A confirmação final será feita pela equipe.</p>
      </form>
    </div>
  </div></section>
}

function BrandStory() {
  return <section id="sobre" className="brand-story section"><div className="container story-grid">
    <div className="story-image"><img src={rusticBurger} width="1254" height="1254" loading="lazy" alt="Hambúrguer artesanal com queijo, bacon e cebola grelhada" /></div>
    <div className="story-copy"><h2>Do cardápio<br /><em>para o seu pedido.</em></h2><p>A Will reúne sanduíches artesanais, clássicos, bebidas, sobremesas e molhos. Aqui você conhece a marca; no delivery, escolhe e conclui o pedido.</p><OrderLink event="order_click_story" className="text-link light">Montar pedido <ArrowRight size={16} /></OrderLink></div>
  </div></section>
}

const process = [
  ['01', 'Preparado', 'O pedido entra em preparo.'],
  ['02', 'Montado', 'O hambúrguer ganha forma.'],
  ['03', 'Embalado', 'Pronto para seguir viagem.'],
  ['04', 'Concluído', 'Delivery ou retirada conforme a opção disponível.'],
]

function Process() {
  return <section className="process section"><div className="container"><div className="section-intro"><h2>Do nosso fogo<br /><em>para sua casa.</em></h2><p>Uma sequência curta que mostra o cuidado entre o preparo e a entrega.</p></div><ol>{process.map(([number, title, text]) => <li key={number}><span>{number}</span><div><h3>{title}</h3><p>{text}</p></div></li>)}</ol></div></section>
}

function DesireBanner() {
  return <section className="desire"><img src={heroBurger} alt="Hambúrguer artesanal da Will Sanduíches em destaque" loading="lazy" /><div className="container desire-copy"><h2>Você ainda<br />tá só olhando?</h2><OrderLink event="delivery_click_banner" className="button button-light">Pedir agora <ArrowRight size={18} /></OrderLink></div></section>
}

function FinalCta() {
  return <section className="final-cta"><div className="container"><h2>Bateu<br /><em>a fome?</em></h2><p>Seu próximo hambúrguer está a poucos cliques.</p><OrderLink event="delivery_click_final" className="button button-light">Pedir agora <ArrowRight size={20} /></OrderLink></div></section>
}

function Footer() {
  return <footer><div className="container footer-grid"><Brand /><nav aria-label="Links do rodapé"><a href="#favoritos" onClick={event => { event.preventDefault(); navigateToHome('favoritos') }}>Favoritos</a><a href="#/pedido" onClick={event => { event.preventDefault(); navigateToOrder() }}>Pedidos</a><a href="#sobre" onClick={event => { event.preventDefault(); navigateToHome('sobre') }}>Sobre</a><OrderLink event="order_click_footer" className="footer-link">Pedir no WhatsApp <ArrowRight size={14} /></OrderLink></nav></div><div className="container footer-bottom"><p>© {new Date().getFullYear()} Will Sanduíches</p><p>Juiz de Fora · MG</p></div></footer>
}

function MobileOrder() {
  const [visible, setVisible] = useState(false)
  const finalVisibleRef = useRef(false)
  useEffect(() => {
    const update = () => setVisible(window.scrollY > window.innerHeight && !finalVisibleRef.current)
    const finalCta = document.querySelector('.final-cta')
    const observer = new IntersectionObserver(([entry]) => { finalVisibleRef.current = entry.isIntersecting; update() }, { threshold: .15 })
    if (finalCta) observer.observe(finalCta)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => { observer.disconnect(); window.removeEventListener('scroll', update) }
  }, [])
  return <div className={`mobile-order${visible ? ' visible' : ''}`} aria-hidden={!visible}><OrderLink event="delivery_click_mobile_fixed">Pedir agora <ArrowRight size={18} /></OrderLink></div>
}

export default function App() {
  const [isOrderPage, setIsOrderPage] = useState(isOrderRoute)
  const isOrderPageRef = useRef(isOrderPage)
  isOrderPageRef.current = isOrderPage
  const pendingSectionRef = useRef<string | undefined>(undefined)

  useEffect(() => {
    const syncRoute = () => setIsOrderPage(isOrderRoute())
    const handleNavigate = (event: Event) => {
      const detail = (event as CustomEvent<{ orderPage: boolean; sectionId?: string }>).detail
      if (!detail.orderPage && !isOrderPageRef.current) {
        pendingSectionRef.current = undefined
        scrollToTarget(detail.sectionId)
        return
      }
      pendingSectionRef.current = detail.sectionId
      setIsOrderPage(detail.orderPage)
    }
    window.addEventListener('popstate', syncRoute)
    window.addEventListener('hashchange', syncRoute)
    window.addEventListener('will:navigate', handleNavigate)
    return () => {
      window.removeEventListener('popstate', syncRoute)
      window.removeEventListener('hashchange', syncRoute)
      window.removeEventListener('will:navigate', handleNavigate)
    }
  }, [])

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    const targetSection = !isOrderPage
      ? (pendingSectionRef.current ?? (window.location.hash ? window.location.hash.slice(1) : undefined))
      : undefined
    pendingSectionRef.current = undefined
    if (targetSection) {
      requestAnimationFrame(() => scrollToTarget(targetSection))
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const observer = reduced ? null : new IntersectionObserver(entries => entries.forEach(entry => entry.isIntersecting && entry.target.classList.add('is-visible')), { threshold: .12 })
    if (observer) document.querySelectorAll('.section, .desire').forEach(element => observer.observe(element))
    let frame = 0
    const progress = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const max = document.documentElement.scrollHeight - window.innerHeight
        document.documentElement.style.setProperty('--page-progress', String(max > 0 ? window.scrollY / max : 0))
      })
    }
    progress()
    window.addEventListener('scroll', progress, { passive: true })
    return () => { observer?.disconnect(); window.removeEventListener('scroll', progress); cancelAnimationFrame(frame) }
  }, [isOrderPage])

  if (isOrderPage) return <><i className="page-progress" aria-hidden="true" /><Header orderPage /><main className="order-page"><OrderSection /></main><Footer /></>
  return <><i className="page-progress" aria-hidden="true" /><Header /><main><Hero /><Favorites /><BrandStory /><Process /><DesireBanner /><FinalCta /></main><Footer /><MobileOrder /></>
}
