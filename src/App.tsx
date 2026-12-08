import { useMemo, useState } from 'react';
import {
  ArrowRight, ArrowUpRight, Check, ChevronDown, ChevronLeft, ChevronRight,
  Globe2, Heart, Menu, Minus, Plus, Search, ShieldCheck, ShoppingBag,
  SlidersHorizontal, Sparkles, Truck, X, Zap, Star, Headphones, Package,
  Instagram, Facebook, Youtube, Mail, Trash2
} from 'lucide-react';

type Product = {
  id: number; name: string; category: string; price: number; oldPrice?: number;
  rating: number; reviews: number; image: string; tag?: string; colors?: string[];
  description: string;
};

const products: Product[] = [
  { id: 1, name: 'Aura Pro Wireless Headphones', category: 'Tech & Gadgets', price: 79.99, oldPrice: 109.99, rating: 4.9, reviews: 284, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&q=85', tag: 'BESTSELLER', colors: ['#242424', '#d8d2c8'], description: 'Immersive sound, all-day comfort and a beautifully minimal design. Your everyday listening, upgraded.' },
  { id: 2, name: 'Everyday Carry Smart Watch', category: 'Tech & Gadgets', price: 119.00, oldPrice: 149, rating: 4.8, reviews: 192, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=85', tag: 'TRENDING', description: 'A versatile timepiece for a more connected everyday. Designed to keep up with your pace.' },
  { id: 3, name: 'Sculptural Ceramic Table Lamp', category: 'Home & Living', price: 64.50, rating: 4.7, reviews: 86, image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900&q=85', description: 'Soft ambient lighting meets timeless form. Bring a little more warmth to your space.' },
  { id: 4, name: 'Minimalist Everyday Backpack', category: 'Travel & Lifestyle', price: 58.00, oldPrice: 72, rating: 4.8, reviews: 143, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900&q=85', tag: 'SAVE 19%', description: 'Thoughtful storage and a clean silhouette, made for commutes, weekends and everywhere between.' },
  { id: 5, name: 'Studio Over-Ear Headphones', category: 'Tech & Gadgets', price: 92.00, rating: 4.6, reviews: 71, image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=900&q=85', description: 'A comfortable listening companion with a studio-inspired look.' },
  { id: 6, name: 'Modern Ceramic Coffee Set', category: 'Home & Living', price: 34.99, oldPrice: 44.99, rating: 4.9, reviews: 118, image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=900&q=85', tag: 'NEW ARRIVAL', description: 'Make slow mornings a little more special with this thoughtfully designed set.' },
  { id: 7, name: 'Performance Running Sneakers', category: 'Fashion', price: 84.00, rating: 4.7, reviews: 203, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&q=85', description: 'Lightweight everyday comfort with a bold, sporty finish.' },
  { id: 8, name: 'Pocket Portable Speaker', category: 'Tech & Gadgets', price: 49.00, oldPrice: 59, rating: 4.8, reviews: 164, image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=900&q=85', tag: 'POPULAR', description: 'Take your soundtrack anywhere with compact sound that makes a statement.' },
];

const categories = ['All products', 'Tech & Gadgets', 'Home & Living', 'Fashion', 'Travel & Lifestyle'];

export default function App() {
  const [category, setCategory] = useState('All products');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('featured');
  const [cart, setCart] = useState<Record<number, number>>({});
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [notice, setNotice] = useState('');
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const visible = useMemo(() => {
    let items = products.filter(p => (category === 'All products' || p.category === category) && (p.name.toLowerCase().includes(query.toLowerCase()) || p.category.toLowerCase().includes(query.toLowerCase())));
    if (sort === 'low') items = [...items].sort((a,b) => a.price-b.price);
    if (sort === 'high') items = [...items].sort((a,b) => b.price-a.price);
    if (sort === 'rating') items = [...items].sort((a,b) => b.rating-a.rating);
    return items;
  }, [category, query, sort]);

  const cartCount = Object.values(cart).reduce((a,b) => a+b, 0);
  const subtotal = products.reduce((sum,p) => sum + p.price*(cart[p.id] || 0), 0);
  const add = (id: number) => setCart(prev => ({...prev, [id]: (prev[id] || 0)+1}));
  const changeQty = (id: number, amount: number) => setCart(prev => {
    const next = {...prev}; const value = (next[id] || 0)+amount;
    if (value <= 0) delete next[id]; else next[id] = value;
    return next;
  });
  const toggleWish = (id: number) => setWishlist(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev,id]);
  const toast = (message: string) => { setNotice(message); window.setTimeout(() => setNotice(''), 2400); };
  const money = (n: number) => '$' + n.toFixed(2);

  return (
    <div className="site-shell">
      <div className="announcement"><span><Sparkles size={13}/> A little something extra: enjoy 10% off your first order</span><span className="announcement-code">USE CODE <b>WELCOME10</b></span></div>
      <header className="header">
        <button className="icon-btn mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu">{mobileMenu ? <X/> : <Menu/>}</button>
        <a className="brand" href="#" aria-label="Global AI Mart home"><span className="brand-mark"><Globe2 size={22}/></span><span>GLOBAL <b>AI MART</b><small>DISCOVER MORE. LIVE BETTER.</small></span></a>
        <nav className={mobileMenu ? 'main-nav nav-open' : 'main-nav'}>
          <a href="#shop" onClick={() => setMobileMenu(false)}>Shop</a><a href="#categories" onClick={() => setMobileMenu(false)}>Categories</a><a href="#story" onClick={() => setMobileMenu(false)}>Our story</a><a href="#footer" onClick={() => setMobileMenu(false)}>Contact</a>
        </nav>
        <div className="header-actions">
          <label className="header-search"><Search size={17}/><input value={query} onChange={e => {setQuery(e.target.value); document.getElementById('shop')?.scrollIntoView({behavior:'smooth'});}} placeholder="Search products..."/></label>
          <button className="icon-btn wishlist-head" aria-label="Wishlist" onClick={() => {setCategory('All products'); setQuery(''); toast(wishlist.length ? wishlist.length+' saved item(s) in your wishlist' : 'Your wishlist is waiting for you');}}><Heart/><span className="action-count">{wishlist.length}</span></button>
          <button className="icon-btn bag-btn" aria-label="Shopping bag" onClick={() => setCartOpen(true)}><ShoppingBag/><span className="action-count">{cartCount}</span></button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/> THE WORLD, AT YOUR DOORSTEP</div><h1>Good finds.<br/><em>Great</em> discoveries.</h1><p>Thoughtfully picked products for the way you live, work and explore. Discover something worth loving.</p><div className="hero-buttons"><a className="btn btn-dark" href="#shop">Explore collection <ArrowUpRight size={17}/></a><a className="text-link" href="#story">Get to know us <ArrowRight size={15}/></a></div><div className="hero-proof"><div className="avatar-stack"><span>J</span><span>A</span><span>M</span><span>+</span></div><div><div className="proof-stars">★★★★★</div><small>Loved by curious shoppers worldwide</small></div></div></div>
          <div className="hero-visual"><img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1400&q=90" alt="Curated lifestyle fashion and accessories"/><div className="hero-float"><span className="float-icon"><Zap size={17}/></span><div><b>Discover the unexpected</b><small>New finds, fresh inspiration.</small></div><ArrowUpRight size={17}/></div><div className="hero-index">01 <span/> 04</div></div>
          <div className="hero-side-note">CURATED FOR EVERYDAY LIFE · EST. 2026</div>
        </section>

        <section className="benefits"><div><span><Truck/></span><p><b>Worldwide delivery</b><small>Shopping without borders</small></p></div><div><span><ShieldCheck/></span><p><b>Secure checkout</b><small>Your details stay protected</small></p></div><div><span><Package/></span><p><b>Curated selection</b><small>Finds worth discovering</small></p></div><div><span><Headphones/></span><p><b>Here to help</b><small>Support when you need it</small></p></div></section>

        <section className="category-section" id="categories"><div className="section-heading"><div><div className="eyebrow">A WORLD OF GOOD THINGS</div><h2>Find your <em>kind</em> of good.</h2></div><a href="#shop" className="text-link">Browse everything <ArrowRight size={16}/></a></div><div className="category-grid">
          <button className="category-tile category-tech" onClick={() => {setCategory('Tech & Gadgets'); document.getElementById('shop')?.scrollIntoView({behavior:'smooth'});}}><img src="https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800&q=85" alt="Technology and gadgets"/><span><small>01 / INNOVATION</small><b>Tech & Gadgets</b><i>Explore <ArrowUpRight size={15}/></i></span></button>
          <button className="category-tile category-home" onClick={() => {setCategory('Home & Living'); document.getElementById('shop')?.scrollIntoView({behavior:'smooth'});}}><img src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&q=85" alt="Home and living"/><span><small>02 / SLOW LIVING</small><b>Home & Living</b><i>Explore <ArrowUpRight size={15}/></i></span></button>
          <button className="category-tile category-fashion" onClick={() => {setCategory('Fashion'); document.getElementById('shop')?.scrollIntoView({behavior:'smooth'});}}><img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=85" alt="Fashion collection"/><span><small>03 / YOUR STYLE</small><b>Fashion</b><i>Explore <ArrowUpRight size={15}/></i></span></button>
          <button className="category-tile category-travel" onClick={() => {setCategory('Travel & Lifestyle'); document.getElementById('shop')?.scrollIntoView({behavior:'smooth'});}}><img src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=85" alt="Travel and lifestyle"/><span><small>04 / GO FURTHER</small><b>Travel & Lifestyle</b><i>Explore <ArrowUpRight size={15}/></i></span></button>
        </div></section>

        <section className="shop-section" id="shop"><div className="section-heading shop-heading"><div><div className="eyebrow">THE GOOD STUFF</div><h2>Worth a closer <em>look.</em></h2><p>Fresh picks, everyday favourites and little things that make a difference.</p></div><div className="shop-controls"><label className="sort-select"><SlidersHorizontal size={15}/><select value={sort} onChange={e => setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rating">Top rated</option></select><ChevronDown size={14}/></label></div></div>
          <div className="filter-row">{categories.map(c => <button key={c} className={category===c?'filter-chip active':'filter-chip'} onClick={() => setCategory(c)}>{c}</button>)}<span className="result-count">{visible.length} PRODUCTS</span></div>
          <div className="product-grid">{visible.map(p => <article className="product-card" key={p.id}><div className="product-image" onClick={() => setSelected(p)}><img src={p.image} alt={p.name} loading="lazy"/>{p.tag && <span className="product-tag">{p.tag}</span>}<button className={wishlist.includes(p.id)?'wish-btn wished':'wish-btn'} onClick={e => {e.stopPropagation(); toggleWish(p.id);}} aria-label="Add to wishlist"><Heart size={17} fill={wishlist.includes(p.id)?'currentColor':'none'}/></button><button className="quick-add" onClick={e => {e.stopPropagation(); add(p.id); toast('Added to your bag');}}>Quick add <Plus size={15}/></button></div><div className="product-info"><div className="product-category">{p.category}</div><button className="product-name" onClick={() => setSelected(p)}>{p.name}</button><div className="product-rating"><span>★</span> {p.rating} <small>({p.reviews})</small></div><div className="product-price">{money(p.price)} {p.oldPrice && <del>{money(p.oldPrice)}</del>}</div></div></article>)}</div>
          {visible.length===0 && <div className="empty-results"><Search size={26}/><h3>No discoveries found.</h3><p>Try another search or explore a different category.</p><button className="btn btn-dark" onClick={() => {setQuery('');setCategory('All products');}}>See all products</button></div>}
          <div className="shop-bottom"><span>SHOWING {visible.length} OF {products.length} CURATED FINDS</span><button className="text-link" onClick={() => {setCategory('All products');setQuery('');}}>View all products <ArrowRight size={15}/></button></div>
        </section>

        <section className="editorial" id="story"><div className="editorial-image"><img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&q=85" alt="Thoughtfully curated shopping experience"/><span>THE ART OF FINDING GOOD</span></div><div className="editorial-copy"><div className="eyebrow">A MORE THOUGHTFUL WAY TO SHOP</div><h2>Not more things.<br/>Just <em>better</em> finds.</h2><p>We believe the best discoveries are the ones that fit naturally into your life. GLOBAL AI MART brings together useful, inspiring and thoughtfully selected finds from around the world — so the good stuff is never far away.</p><a href="#shop" className="btn btn-dark">Find your next favourite <ArrowUpRight size={17}/></a><div className="editorial-note"><Globe2 size={18}/> GOOD FINDS HAVE NO BORDERS.</div></div></section>

        <section className="newsletter"><div className="newsletter-icon"><Mail size={22}/></div><div className="newsletter-copy"><div className="eyebrow">A NOTE FROM AROUND THE WORLD</div><h2>Good things land in your inbox.</h2><p>New finds, fresh inspiration and first dibs on special offers. No noise, just the good stuff.</p></div><form className="newsletter-form" onSubmit={e => {e.preventDefault(); if(email.includes('@')) setSubscribed(true);}}><div><input type="email" required placeholder="Your email address" value={email} onChange={e=>setEmail(e.target.value)}/><button type="submit" aria-label="Subscribe"><ArrowRight/></button></div><small>{subscribed ? 'You’re on the list. Welcome aboard!' : 'By subscribing, you agree to receive our occasional updates.'}</small></form></section>
      </main>

      <footer id="footer"><div className="footer-main"><div className="footer-brand"><a className="brand brand-light" href="#"><span className="brand-mark"><Globe2 size={22}/></span><span>GLOBAL <b>AI MART</b><small>DISCOVER MORE. LIVE BETTER.</small></span></a><p>Curated discoveries for a world that never stops exploring.</p><div className="socials"><a href="https://instagram.com" aria-label="Instagram"><Instagram/></a><a href="https://facebook.com" aria-label="Facebook"><Facebook/></a><a href="https://youtube.com" aria-label="YouTube"><Youtube/></a></div></div><div className="footer-col"><b>EXPLORE</b><a href="#shop">Shop all</a><a href="#categories">Categories</a><a href="#story">Our story</a><a href="#shop">New arrivals</a></div><div className="footer-col"><b>NEED A HAND?</b><a href="mailto:hello@globalaimart.com">Contact us</a><a href="#footer">Shipping information</a><a href="#footer">Returns & refunds</a><a href="#footer">FAQs</a></div><div className="footer-col"><b>THE DETAILS</b><a href="#footer">Privacy policy</a><a href="#footer">Terms of service</a><a href="#footer">Cookie policy</a><div className="currency"><Globe2 size={14}/> Global · USD <ChevronDown size={13}/></div></div></div><div className="footer-bottom"><span>© 2026 GLOBAL AI MART. ALL RIGHTS RESERVED.</span><span>MADE FOR THE CURIOUS. <Heart size={12} fill="currentColor"/></span><span>SHOP THE WORLD, YOUR WAY.</span></div></footer>

      {cartOpen && <div className="overlay" onMouseDown={e => {if(e.target===e.currentTarget)setCartOpen(false);}}><aside className="cart-drawer"><div className="drawer-head"><div><small>YOUR SELECTION</small><h3>Your shopping bag <span>({cartCount})</span></h3></div><button className="icon-btn" onClick={() => setCartOpen(false)}><X/></button></div>{cartCount===0 ? <div className="cart-empty"><ShoppingBag size={38}/><h3>Your bag is taking a little break.</h3><p>Let's find something you'll love.</p><button className="btn btn-dark" onClick={() => setCartOpen(false)}>Continue exploring</button></div> : <><div className="cart-items">{products.filter(p=>cart[p.id]).map(p=><div className="cart-item" key={p.id}><img src={p.image} alt={p.name}/><div className="cart-item-info"><b>{p.name}</b><span>{money(p.price)}</span><div className="qty-control"><button onClick={()=>changeQty(p.id,-1)}><Minus size={13}/></button><span>{cart[p.id]}</span><button onClick={()=>changeQty(p.id,1)}><Plus size={13}/></button></div></div><button className="remove-item" onClick={()=>setCart(prev=>{const n={...prev};delete n[p.id];return n;})}><Trash2 size={16}/></button></div>)}</div><div className="cart-summary"><div><span>Subtotal</span><b>{money(subtotal)}</b></div><p>Shipping and taxes calculated at checkout.</p><button className="btn btn-dark checkout-btn" onClick={()=>toast('Checkout demo — connect a payment provider to accept orders.')}>Continue to checkout <ArrowRight size={17}/></button><small><ShieldCheck size={14}/> Secure checkout experience</small></div></>}</aside></div>}

      {selected && <div className="overlay modal-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setSelected(null);}}><div className="product-modal"><button className="modal-close icon-btn" onClick={()=>setSelected(null)}><X/></button><img src={selected.image} alt={selected.name}/><div className="modal-info"><div className="eyebrow">{selected.category}</div><h2>{selected.name}</h2><div className="product-rating"><span>★</span> {selected.rating} <small>({selected.reviews} reviews)</small></div><div className="modal-price">{money(selected.price)} {selected.oldPrice && <del>{money(selected.oldPrice)}</del>}</div><p>{selected.description}</p><div className="modal-perks"><span><Truck size={16}/> Worldwide delivery</span><span><ShieldCheck size={16}/> Secure payment</span></div><button className="btn btn-dark modal-add" onClick={()=>{add(selected.id);setSelected(null);setCartOpen(true);}}>Add to bag <ShoppingBag size={17}/></button><button className="modal-wish" onClick={()=>toggleWish(selected.id)}><Heart size={16} fill={wishlist.includes(selected.id)?'currentColor':'none'}/> {wishlist.includes(selected.id)?'Saved to wishlist':'Add to wishlist'}</button></div></div></div>}
      {notice && <div className="toast"><Check size={17}/>{notice}</div>}
    </div>
  );
}
