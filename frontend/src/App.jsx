import { useEffect, useState } from 'react'
import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:8083/api' })

export default function App() {
  const [page, setPage] = useState('Dashboard')
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [history, setHistory] = useState([])
  const [stats, setStats] = useState({})
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')
  const [productForm, setProductForm] = useState({ name:'', sku:'', description:'', price:'', quantity:0, minimumStock:5, category:{id:''}, supplier:{id:''} })
  const [categoryForm, setCategoryForm] = useState({ name:'', description:'' })
  const [supplierForm, setSupplierForm] = useState({ name:'', email:'', phone:'', address:'' })
  const [stockForm, setStockForm] = useState({ productId:'', quantity:1, remarks:'' })

  async function loadAll() {
    try {
      const [p,c,s,h,d] = await Promise.all([
        api.get('/products'), api.get('/categories'), api.get('/suppliers'),
        api.get('/stock/history'), api.get('/dashboard')
      ])
      setProducts(p.data); setCategories(c.data); setSuppliers(s.data)
      setHistory(h.data); setStats(d.data)
    } catch (e) { setMessage(e.response?.data?.message || 'Cannot connect to backend. Check that Spring Boot and MySQL are running.') }
  }

  useEffect(() => { loadAll() }, [])

  async function run(action) {
    try { await action(); setMessage('Operation completed successfully.'); await loadAll() }
    catch (e) { setMessage(e.response?.data?.message || 'Something went wrong.') }
  }

  async function saveProduct(e) {
    e.preventDefault()
    const payload = { ...productForm, price:Number(productForm.price), quantity:Number(productForm.quantity), minimumStock:Number(productForm.minimumStock),
      category: productForm.category.id ? {id:Number(productForm.category.id)} : null,
      supplier: productForm.supplier.id ? {id:Number(productForm.supplier.id)} : null }
    await run(() => api.post('/products', payload))
    setProductForm({ name:'', sku:'', description:'', price:'', quantity:0, minimumStock:5, category:{id:''}, supplier:{id:''} })
  }

  async function saveCategory(e) {
    e.preventDefault()
    await run(() => api.post('/categories', categoryForm))
    setCategoryForm({name:'',description:''})
  }

  async function saveSupplier(e) {
    e.preventDefault()
    await run(() => api.post('/suppliers', supplierForm))
    setSupplierForm({name:'',email:'',phone:'',address:''})
  }

  async function stock(type, e) {
    e.preventDefault()
    await run(() => api.post(`/stock/${type}`, {...stockForm, productId:Number(stockForm.productId), quantity:Number(stockForm.quantity)}))
    setStockForm({productId:'',quantity:1,remarks:''})
  }

  async function deleteProduct(id) {
    if (window.confirm('Delete this product?')) await run(() => api.delete(`/products/${id}`))
  }

  const shownProducts = products.filter(p => `${p.name} ${p.sku}`.toLowerCase().includes(search.toLowerCase()))
  const lowStock = products.filter(p => p.quantity <= p.minimumStock)

  function field(label, value, onChange, type='text', required=true) {
    return <label>{label}<input type={type} value={value} required={required} onChange={e=>onChange(e.target.value)} /></label>
  }

  return <div className="layout">
    <aside className="sidebar">
      <div className="brand">Stock<span>Wise</span></div>
      <p className="side-caption">INVENTORY WORKSPACE</p>
      {['Dashboard','Products','Categories','Suppliers','Stock Management','Transactions'].map(item =>
        <button key={item} className={page===item?'nav active':'nav'} onClick={()=>setPage(item)}>{item}</button>)}
      <div className="side-bottom">Inventory Management System<br/><small>Version 1.0</small></div>
    </aside>
    <main className="main">
      <header><div><p className="eyebrow">INVENTORY MANAGEMENT</p><h1>{page}</h1></div><button className="refresh" onClick={loadAll}>↻ Refresh</button></header>
      {message && <div className="message" onClick={()=>setMessage('')}>{message} <b>×</b></div>}

      {page==='Dashboard' && <>
        <section className="stats">
          <Stat title="Total Products" value={stats.totalProducts ?? 0}/>
          <Stat title="Total Stock Units" value={stats.totalUnits ?? 0}/>
          <Stat title="Low Stock Items" value={stats.lowStockProducts ?? 0} warning/>
          <Stat title="Suppliers" value={stats.totalSuppliers ?? 0}/>
        </section>
        <section className="panel"><div className="panel-heading"><h2>Low Stock Alerts</h2><span className="tag red">{lowStock.length} items</span></div>
          <ProductTable rows={lowStock} onDelete={deleteProduct} compact/></section>
        <section className="panel"><div className="panel-heading"><h2>Recent Stock Transactions</h2></div><TransactionTable rows={history.slice(0,5)}/></section>
      </>}

      {page==='Products' && <section className="content-grid">
        <section className="panel"><h2>Add Product</h2><form onSubmit={saveProduct}>
          {field('Product name',productForm.name,v=>setProductForm({...productForm,name:v}))}
          {field('SKU',productForm.sku,v=>setProductForm({...productForm,sku:v}))}
          {field('Description',productForm.description,v=>setProductForm({...productForm,description:v}), 'text', false)}
          {field('Price',productForm.price,v=>setProductForm({...productForm,price:v}),'number')}
          {field('Opening quantity',productForm.quantity,v=>setProductForm({...productForm,quantity:v}),'number')}
          {field('Minimum stock',productForm.minimumStock,v=>setProductForm({...productForm,minimumStock:v}),'number')}
          <label>Category<select value={productForm.category.id} onChange={e=>setProductForm({...productForm,category:{id:e.target.value}})}><option value="">No category</option>{categories.map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select></label>
          <label>Supplier<select value={productForm.supplier.id} onChange={e=>setProductForm({...productForm,supplier:{id:e.target.value}})}><option value="">No supplier</option>{suppliers.map(s=><option value={s.id} key={s.id}>{s.name}</option>)}</select></label>
          <button className="primary">Save Product</button>
        </form></section>
        <section className="panel"><div className="panel-heading"><h2>Product List</h2><input className="search" placeholder="Search name or SKU..." value={search} onChange={e=>setSearch(e.target.value)}/></div><ProductTable rows={shownProducts} onDelete={deleteProduct}/></section>
      </section>}

      {page==='Categories' && <section className="content-grid">
        <section className="panel"><h2>Add Category</h2><form onSubmit={saveCategory}>{field('Category name',categoryForm.name,v=>setCategoryForm({...categoryForm,name:v}))}{field('Description',categoryForm.description,v=>setCategoryForm({...categoryForm,description:v}),'text',false)}<button className="primary">Save Category</button></form></section>
        <section className="panel"><h2>Categories</h2><table><thead><tr><th>ID</th><th>Name</th><th>Description</th></tr></thead><tbody>{categories.map(c=><tr key={c.id}><td>{c.id}</td><td>{c.name}</td><td>{c.description}</td></tr>)}</tbody></table></section>
      </section>}

      {page==='Suppliers' && <section className="content-grid">
        <section className="panel"><h2>Add Supplier</h2><form onSubmit={saveSupplier}>{field('Supplier name',supplierForm.name,v=>setSupplierForm({...supplierForm,name:v}))}{field('Email',supplierForm.email,v=>setSupplierForm({...supplierForm,email:v}),'email',false)}{field('Phone',supplierForm.phone,v=>setSupplierForm({...supplierForm,phone:v}),'text',false)}{field('Address',supplierForm.address,v=>setSupplierForm({...supplierForm,address:v}),'text',false)}<button className="primary">Save Supplier</button></form></section>
        <section className="panel"><h2>Suppliers</h2><table><thead><tr><th>Name</th><th>Email</th><th>Phone</th></tr></thead><tbody>{suppliers.map(s=><tr key={s.id}><td>{s.name}</td><td>{s.email}</td><td>{s.phone}</td></tr>)}</tbody></table></section>
      </section>}

      {page==='Stock Management' && <section className="content-grid">
        <section className="panel"><h2>Stock In / Stock Out</h2><form onSubmit={e=>stock('in',e)}>
          <label>Product<select required value={stockForm.productId} onChange={e=>setStockForm({...stockForm,productId:e.target.value})}><option value="">Select product</option>{products.map(p=><option key={p.id} value={p.id}>{p.name} (Available: {p.quantity})</option>)}</select></label>
          {field('Quantity',stockForm.quantity,v=>setStockForm({...stockForm,quantity:v}),'number')}
          {field('Remarks',stockForm.remarks,v=>setStockForm({...stockForm,remarks:v}),'text',false)}
          <div className="button-row"><button className="primary">Stock In</button><button type="button" className="secondary" onClick={e=>stock('out',{preventDefault:()=>{}})}>Stock Out</button></div>
        </form><p className="hint">Stock Out validates available quantity and prevents negative inventory.</p></section>
        <section className="panel"><h2>Current Inventory</h2><ProductTable rows={products}/></section>
      </section>}

      {page==='Transactions' && <section className="panel"><h2>Stock Transaction History</h2><TransactionTable rows={history}/></section>}
    </main>
  </div>
}

function Stat({title,value,warning}) {
  return <div className="stat-card"><p>{title}</p><strong className={warning?'warn':''}>{value}</strong><small>Current overview</small></div>
}
function ProductTable({rows,onDelete,compact}) {
  if (!rows?.length) return <p className="empty">No products found.</p>
  return <div className="table-wrap"><table><thead><tr><th>Product</th><th>SKU</th><th>Price</th><th>Quantity</th><th>Status</th>{!compact&&onDelete&&<th>Action</th>}</tr></thead><tbody>
    {rows.map(p=><tr key={p.id}><td>{p.name}</td><td>{p.sku}</td><td>₹{p.price}</td><td>{p.quantity}</td><td><span className={p.quantity<=p.minimumStock?'tag red':'tag green'}>{p.quantity<=p.minimumStock?'Low stock':'In stock'}</span></td>{!compact&&onDelete&&<td><button className="delete" onClick={()=>onDelete(p.id)}>Delete</button></td>}</tr>)}
  </tbody></table></div>
}
function TransactionTable({rows}) {
  if (!rows?.length) return <p className="empty">No transactions yet.</p>
  return <div className="table-wrap"><table><thead><tr><th>Product</th><th>Type</th><th>Quantity</th><th>Remarks</th><th>Date</th></tr></thead><tbody>
    {rows.map(t=><tr key={t.id}><td>{t.product?.name}</td><td><span className={t.transactionType==='IN'?'tag green':'tag red'}>{t.transactionType}</span></td><td>{t.quantity}</td><td>{t.remarks}</td><td>{t.transactionDate?.replace('T',' ')}</td></tr>)}
  </tbody></table></div>
}
