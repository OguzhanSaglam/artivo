import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, Bell, ChevronDown,
  ChevronLeft, ChevronRight, CircleHelp, Download, ExternalLink, Eye,
  FileText, Filter, Gauge, LayoutDashboard, Megaphone, Menu, MoreHorizontal,
  MousePointer2, Plus, Search, Settings2, Sparkles, Target, TrendingUp,
  Users, Wallet, X, Zap,
} from "lucide-react";
import {
  Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts";

type Page = "overview" | "campaigns" | "funnel" | "channels" | "creative";
type Campaign = { name: string; channel: string; status: "Yayında" | "Taslak" | "Tamamlandı"; spend: number; revenue: number; roas: number; initials: string; color: string };

const initialCampaigns: Campaign[] = [
  { name: "Yazın Ritmini Yakala", channel: "Instagram · Meta", status: "Yayında", spend: 18450, revenue: 92750, roas: 5.03, initials: "YR", color: "coral" },
  { name: "Yeni Sezon / Lansman", channel: "Google Ads", status: "Yayında", spend: 12300, revenue: 68400, roas: 5.56, initials: "YS", color: "blue" },
  { name: "Sepetini Tamamla", channel: "TikTok Ads", status: "Yayında", spend: 8750, revenue: 39250, roas: 4.49, initials: "ST", color: "lilac" },
  { name: "Hafta Sonu Fırsatı", channel: "Instagram · Meta", status: "Taslak", spend: 4200, revenue: 0, roas: 0, initials: "HF", color: "yellow" },
  { name: "Marka Araması", channel: "Google Ads", status: "Tamamlandı", spend: 6100, revenue: 31800, roas: 5.21, initials: "MA", color: "mint" },
];

const trend30 = [
  { day: "1 Haz", sales: 18, spend: 8 }, { day: "4 Haz", sales: 25, spend: 13 }, { day: "7 Haz", sales: 21, spend: 10 },
  { day: "10 Haz", sales: 36, spend: 19 }, { day: "13 Haz", sales: 30, spend: 15 }, { day: "16 Haz", sales: 44, spend: 23 },
  { day: "19 Haz", sales: 39, spend: 20 }, { day: "22 Haz", sales: 57, spend: 29 }, { day: "25 Haz", sales: 49, spend: 24 },
  { day: "28 Haz", sales: 69, spend: 35 }, { day: "30 Haz", sales: 64, spend: 31 },
];
const trend7 = trend30.slice(-6);
const trend90 = [...trend30, ...[
  { day: "3 Tem", sales: 60, spend: 28 }, { day: "6 Tem", sales: 78, spend: 39 }, { day: "9 Tem", sales: 70, spend: 34 },
  { day: "12 Tem", sales: 86, spend: 41 }, { day: "15 Tem", sales: 76, spend: 37 },
]];

const navItems: { id: Page; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Genel Bakış", icon: LayoutDashboard },
  { id: "campaigns", label: "Kampanyalar", icon: Megaphone },
  { id: "funnel", label: "Satış Hunisi", icon: Filter },
  { id: "channels", label: "Reklam Kanalları", icon: Activity },
  { id: "creative", label: "Yaratıcılar", icon: Sparkles },
];

const titles: Record<Page, { eyebrow: string; title: string; subtitle: string }> = {
  overview: { eyebrow: "PAZARLAMA MERKEZİ", title: "İyi günler", subtitle: "İşler yolunda. İşte markanızın son 30 gündeki hikâyesi." },
  campaigns: { eyebrow: "KAMPANYA YÖNETİMİ", title: "Kampanyalar", subtitle: "Tüm kampanyalarınızın nabzı, tek bir yerde." },
  funnel: { eyebrow: "DÖNÜŞÜM ANALİZİ", title: "Satış hunisi", subtitle: "İlk temastan sadık müşteriye, her adımı görün." },
  channels: { eyebrow: "PERFORMANS ANALİZİ", title: "Reklam kanalları", subtitle: "Bütçenizin nerede daha iyi çalıştığını keşfedin." },
  creative: { eyebrow: "İÇERİK STÜDYOSU", title: "Yaratıcılar", subtitle: "Fikirlerinizi durdurulamaz kampanyalara dönüştürün." },
};

function money(value: number) { return new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(value); }

export default function Home() {
  const [page, setPage] = useState<Page>("overview");
  const [period, setPeriod] = useState("30 gün");
  const [campaigns, setCampaigns] = useState(initialCampaigns);
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [editingCreative, setEditingCreative] = useState({ name: "Yazın ritmini yakala", description: "Sıcak günler, yeni keşifler. Sezonun favorileri şimdi seninle." });
  const [editingCreativeId, setEditingCreativeId] = useState<string | null>(null);
  const [creatives, setCreatives] = useState([
    { id: "summer", kind: "sun", tag: "EN ÇOK TIKLANAN", name: "Yazın ritmini yakala", description: "Sezonun favorileri şimdi seninle.", metric: "%4,8", metricLabel: "tıklama oranı" },
    { id: "season", kind: "orbit", tag: "YENİ YAYINDA", name: "Yeni sezon, yeni sen", description: "Kendine ayırdığın zaman.", metric: "%3,9", metricLabel: "tıklama oranı" },
    { id: "coffee", kind: "paper", tag: "TASLAK", name: "Günün küçük molası", description: "Bir yudum mutluluk.", metric: "—", metricLabel: "henüz yayınlanmadı" },
  ]);
  const [savedToast, setSavedToast] = useState("");
  const [campaignName, setCampaignName] = useState("");
  const [campaignChannel, setCampaignChannel] = useState("Instagram · Meta");
  const filteredCampaigns = useMemo(() => campaigns.filter((c) => `${c.name} ${c.channel} ${c.status}`.toLocaleLowerCase("tr").includes(search.toLocaleLowerCase("tr"))), [campaigns, search]);
  const chartData = period === "7 gün" ? trend7 : period === "90 gün" ? trend90 : trend30;
  const pageInfo = titles[page];

  const addCampaign = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!campaignName.trim()) return;
    setCampaigns((current) => [{ name: campaignName.trim(), channel: campaignChannel, status: "Taslak", spend: 0, revenue: 0, roas: 0, initials: campaignName.trim().slice(0, 2).toLocaleUpperCase("tr"), color: "blue" }, ...current]);
    setCampaignName(""); setShowCreate(false); setPage("campaigns"); setSavedToast("Kampanya taslaklara eklendi.");
    window.setTimeout(() => setSavedToast(""), 2800);
  };

  const exportCampaigns = () => {
    const rows = [["Kampanya", "Kanal", "Durum", "Harcama", "Gelir", "ROAS"], ...campaigns.map((c) => [c.name, c.channel, c.status, c.spend, c.revenue, c.roas])];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" })); link.download = "artivo-kampanyalar.csv"; link.click(); URL.revokeObjectURL(link.href);
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><span /><span /><span /></div>
          <span className="brand-name">artivo<span>.</span></span>
          <button className="icon-button sidebar-close" onClick={() => setMobileNav(false)} aria-label="Menüyü kapat"><X size={18} /></button>
        </div>
        <button className="workspace-switch"><span className="workspace-avatar">D</span><span className="workspace-copy"><b>Demo Studio</b><small>Ücretsiz plan</small></span><ChevronDown size={15} /></button>
        <div className="nav-caption">ÇALIŞMA ALANI</div>
        <nav className="main-nav" aria-label="Ana gezinme">
          {navItems.map((item) => { const Icon = item.icon; return <button key={item.id} className={`nav-link ${page === item.id ? "active" : ""}`} onClick={() => { setPage(item.id); setMobileNav(false); }}><Icon size={18} strokeWidth={1.8} /><span>{item.label}</span>{item.id === "campaigns" && <i className="nav-count">{campaigns.length}</i>}</button>; })}
        </nav>
        <div className="sidebar-spacer" />
        <div className="upgrade-card"><div className="upgrade-icon"><Zap size={17} fill="currentColor" /></div><b>Daha büyük düşün.</b><p>Tüm kanallarını bağla, daha fazlasını keşfet.</p><button onClick={() => setSavedToast("Plan seçenekleri yakında burada.")}>Planları keşfet <ArrowRight size={14} /></button></div>
        <div className="sidebar-bottom"><button className="nav-link" onClick={() => setSavedToast("Yardım merkezi yakında açılacak.")}><CircleHelp size={18} /><span>Yardım merkezi</span></button><button className="profile-row"><span className="profile-avatar">DK</span><span className="profile-copy"><b>Demo Kullanıcı</b><small>Yönetici</small></span><MoreHorizontal size={18} /></button></div>
      </aside>
      {mobileNav && <button className="mobile-scrim" onClick={() => setMobileNav(false)} aria-label="Menüyü kapat" />}

      <main className="main-area">
        <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" onClick={() => setMobileNav(true)} aria-label="Menüyü aç"><Menu size={21} /></button><div className="breadcrumb"><span>Demo Studio</span><ChevronRight size={14} /><b>{navItems.find((n) => n.id === page)?.label}</b></div></div><div className="topbar-actions"><div className="search-box"><Search size={16} /><input aria-label="Ara" placeholder="Her yerde ara..." value={search} onChange={(e) => setSearch(e.target.value)} /><kbd>⌘ K</kbd></div><button className={`icon-button notification-button ${showNotifications ? "selected" : ""}`} aria-label="Bildirimler" onClick={() => setShowNotifications(!showNotifications)}><Bell size={18} /><i /></button><button className="top-avatar" aria-label="Hesap menüsü">DK</button>{showNotifications && <div className="notification-popover"><b>Hepsi bu kadar!</b><p>Şimdilik yeni bildiriminiz yok.</p></div>}</div></header>

        <div className="page-wrap">
          <section className="page-heading"><div><div className="eyebrow"><span className="eyebrow-dot" />{pageInfo.eyebrow}</div><h1>{pageInfo.title}</h1><p>{pageInfo.subtitle}</p></div><div className="heading-actions">{page === "overview" && <button className="button button-outline" onClick={exportCampaigns}><Download size={15} /> Raporu indir</button>}<button className="button button-primary" onClick={() => setShowCreate(true)}><Plus size={16} /> Yeni kampanya</button></div></section>

          {page === "overview" && <>
            <div className="metric-grid">
              <Metric icon={Wallet} label="Toplam gelir" value="₺186.420" change="%18,6" note="geçen döneme göre" up />
              <Metric icon={MousePointer2} label="Reklam harcaması" value="₺43.800" change="%4,2" note="geçen döneme göre" up={false} />
              <Metric icon={Target} label="Reklam getirisi" value="4,26x" change="%12,8" note="geçen döneme göre" up />
              <Metric icon={Users} label="Yeni müşteriler" value="1.284" change="%9,3" note="geçen döneme göre" up />
            </div>
            <section className="chart-card"><div className="card-heading"><div><div className="card-kicker">PERFORMANSIN NABZI</div><h2>Gelir ve reklam harcaması</h2><p>Yatırımınızın geri dönüşünü zaman içinde takip edin.</p></div><div className="chart-tools"><div className="legend"><span className="legend-sales" /> Gelir <span className="legend-spend" /> Harcama</div><div className="period-select"><select value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Dönem seç"><option>7 gün</option><option>30 gün</option><option>90 gün</option></select><span>{period}</span><ChevronDown size={14} /></div></div></div><div className="chart-summary"><strong>₺186.420</strong><span className="positive-pill"><ArrowUpRight size={13} /> %18,6</span><small>son {period}</small></div><div className="main-chart"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={chartData} margin={{ top: 14, right: 10, left: -18, bottom: 0 }}><defs><linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#263a8b" stopOpacity={0.16} /><stop offset="100%" stopColor="#263a8b" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#eeece5" vertical={false} /><XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#96958f", fontSize: 11 }} dy={10} /><YAxis tickLine={false} axisLine={false} tick={{ fill: "#96958f", fontSize: 11 }} tickFormatter={(v) => `${v}k`} /><Tooltip contentStyle={{ border: "1px solid #ece9df", borderRadius: 12, boxShadow: "0 8px 24px #17203a12", fontSize: 12 }} formatter={(v, name) => [`₺${v} bin`, name === "sales" ? "Gelir" : "Harcama"]} /><Area type="monotone" dataKey="sales" stroke="#263a8b" strokeWidth={2.6} fill="url(#salesFill)" activeDot={{ r: 5, strokeWidth: 2, fill: "#fff" }} /><Line type="monotone" dataKey="spend" stroke="#d7a75a" strokeWidth={2} dot={false} activeDot={{ r: 4 }} /></ComposedChart></ResponsiveContainer></div><div className="chart-foot"><span><span className="tiny-pulse" /> Veriler bugün 09:41'de güncellendi</span><button onClick={() => setPage("channels")}>Detaylı analize git <ArrowRight size={14} /></button></div></section>
            <div className="lower-grid"><section className="panel-card campaign-panel"><div className="panel-heading"><div><div className="card-kicker">SON AKTİVİTE</div><h2>Öne çıkan kampanyalar</h2></div><button className="text-link" onClick={() => setPage("campaigns")}>Tümünü gör <ArrowRight size={14} /></button></div><CampaignTable rows={campaigns.slice(0, 4)} compact /></section><section className="panel-card insight-panel"><div className="insight-top"><span className="insight-icon"><Sparkles size={17} /></span><span className="insight-label">ARTIVO ÖNERİSİ</span><button className="icon-button mini-more" aria-label="Daha fazla"><MoreHorizontal size={17} /></button></div><h3>Burada büyüme fırsatı var.</h3><p>Instagram kampanyanızın dönüşüm oranı bu hafta <b>%23 yükseldi.</b> Bütçeyi küçük bir adımla artırmayı deneyin.</p><button className="insight-link" onClick={() => setPage("channels")}>Kanal performansını incele <ArrowRight size={14} /></button><div className="insight-sparkline"><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /></div></section></div>
            <div className="lower-grid secondary-row"><section className="panel-card funnel-mini"><div className="panel-heading"><div><div className="card-kicker">DÖNÜŞÜM YOLCULUĞU</div><h2>Satış hunisi</h2></div><button className="text-link" onClick={() => setPage("funnel")}>Ayrıntılar <ArrowRight size={14} /></button></div><MiniFunnel /></section><section className="panel-card channel-mini"><div className="panel-heading"><div><div className="card-kicker">BÜTÇE DAĞILIMI</div><h2>Kanala göre harcama</h2></div><button className="icon-button mini-more" aria-label="Daha fazla"><MoreHorizontal size={17} /></button></div><ChannelBars /></section></div>
          </>}

          {page === "campaigns" && <section className="panel-card full-panel"><div className="list-toolbar"><div><div className="card-kicker">TÜM KAMPANYALAR</div><h2>Kampanyalar <span className="count-badge">{filteredCampaigns.length}</span></h2></div><div className="list-actions"><div className="search-box table-search"><Search size={15} /><input aria-label="Kampanya ara" placeholder="Kampanya ara..." value={search} onChange={(e) => setSearch(e.target.value)} /></div><button className="button button-outline button-small" onClick={exportCampaigns}><Download size={14} /> Dışa aktar</button></div></div><CampaignTable rows={filteredCampaigns} /><div className="table-footer"><span>{filteredCampaigns.length} kampanyadan {filteredCampaigns.length} tanesi gösteriliyor</span><div className="pagination"><button aria-label="Önceki"><ChevronLeft size={16} /></button><button className="current-page">1</button><button aria-label="Sonraki"><ChevronRight size={16} /></button></div></div></section>}

          {page === "funnel" && <><div className="funnel-summary-row"><Metric icon={Eye} label="Toplam erişim" value="248.6K" change="%14,2" note="önceki döneme göre" up /><Metric icon={MousePointer2} label="Ürün sayfası ziyareti" value="18.420" change="%8,4" note="önceki döneme göre" up /><Metric icon={Wallet} label="Satın alma" value="1.284" change="%11,6" note="önceki döneme göre" up /></div><section className="panel-card funnel-page-card"><div className="panel-heading"><div><div className="card-kicker">SON 30 GÜN</div><h2>Müşterilerinizin yolculuğu</h2><p>Her adımda kaç kişinin devam ettiğini ve nerede dönüştüğünü görün.</p></div><button className="period-select period-static" onClick={() => setPeriod(period === "30 gün" ? "90 gün" : "30 gün")}>{period}<ChevronDown size={14} /></button></div><FunnelDetailed /></section></>}

          {page === "channels" && <><div className="metric-grid channel-metrics"><Metric icon={Gauge} label="Ortalama ROAS" value="4,26x" change="%12,8" note="geçen döneme göre" up /><Metric icon={Wallet} label="Toplam harcama" value="₺43.800" change="%4,2" note="geçen döneme göre" up={false} /><Metric icon={TrendingUp} label="Dönüşüm değeri" value="₺186.420" change="%18,6" note="geçen döneme göre" up /><Metric icon={Users} label="Dönüşümler" value="1.284" change="%9,3" note="geçen döneme göre" up /></div><section className="panel-card channel-page-card"><div className="panel-heading"><div><div className="card-kicker">KANAL KARŞILAŞTIRMASI</div><h2>Her kanalın katkısı</h2><p>Harcama, dönüşüm ve reklam getirisiyle bütün resmi görün.</p></div><span className="period-select period-label">Son 30 gün <ChevronDown size={14} /></span></div><ChannelComparison /></section></>}

          {page === "creative" && <><section className="creative-intro"><span className="creative-intro-icon"><Sparkles size={22} /></span><div><b>İyi fikirler, iyi sonuçlar getirir.</b><p>Kampanyalarınızın yaratıcı içeriklerini burada bir araya getirin.</p></div><button className="button button-outline" onClick={() => { setEditingCreative({ name: "Yeni yaratıcı fikir", description: "Yeni kampanyanızın hikâyesini burada yazın." }); setEditingCreativeId(null); setShowEdit(true); }}><Plus size={15} /> İçerik ekle</button></section><div className="creative-grid">{creatives.map((creative) => <CreativeCard key={creative.id} kind={creative.kind} tag={creative.tag} title={creative.name} subtitle={creative.description} metric={creative.metric} metricLabel={creative.metricLabel} onEdit={() => { setEditingCreative({ name: creative.name, description: creative.description }); setEditingCreativeId(creative.id); setShowEdit(true); }} />)}</div><div className="creative-footnote"><FileText size={15} /> Değişiklikler bu çalışma oturumu boyunca saklanır.</div></>}
        </div>
        <footer className="footer"><span>© 2025 Artivo Studio</span><span>İşin yaratıcı tarafı. Sonuçların gerçek tarafı.</span><button onClick={() => setSavedToast("Her şey güncel.")}>Durum: <i /> Her şey yolunda</button></footer>
      </main>

      {showCreate && <Modal title="Yeni kampanya oluştur" subtitle="Bir kampanya taslağı başlatın. Detayları daha sonra ekleyebilirsiniz." onClose={() => setShowCreate(false)}><form className="modal-form" onSubmit={addCampaign}><label>Kampanya adı<input autoFocus value={campaignName} onChange={(e) => setCampaignName(e.target.value)} placeholder="Örn. Yaz koleksiyonu" required /></label><label>Reklam kanalı<select value={campaignChannel} onChange={(e) => setCampaignChannel(e.target.value)}><option>Instagram · Meta</option><option>Google Ads</option><option>TikTok Ads</option><option>E-posta</option></select></label><div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setShowCreate(false)}>Vazgeç</button><button type="submit" className="button button-primary"><Plus size={15} /> Taslak oluştur</button></div></form></Modal>}
      {showEdit && <Modal title={editingCreativeId ? "Yaratıcı içeriği düzenle" : "Yeni yaratıcı içerik"} subtitle="Kampanya mesajınızı burada güncelleyebilirsiniz." onClose={() => setShowEdit(false)}><form className="modal-form" onSubmit={(e) => { e.preventDefault(); if (editingCreativeId) { setCreatives((current) => current.map((creative) => creative.id === editingCreativeId ? { ...creative, name: editingCreative.name, description: editingCreative.description } : creative)); } else { setCreatives((current) => [{ id: `creative-${Date.now()}`, kind: "paper", tag: "YENİ TASLAK", name: editingCreative.name, description: editingCreative.description, metric: "—", metricLabel: "henüz yayınlanmadı" }, ...current]); } setShowEdit(false); setSavedToast("Yaratıcı içerik kaydedildi."); window.setTimeout(() => setSavedToast(""), 2800); }}><label>İçerik başlığı<input value={editingCreative.name} onChange={(e) => setEditingCreative({ ...editingCreative, name: e.target.value })} required /></label><label>Açıklama<textarea rows={4} value={editingCreative.description} onChange={(e) => setEditingCreative({ ...editingCreative, description: e.target.value })} /></label><div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setShowEdit(false)}>Vazgeç</button><button type="submit" className="button button-primary">Değişiklikleri kaydet</button></div></form></Modal>}
      {savedToast && <div className="toast-message"><span className="toast-check">✓</span>{savedToast}<button onClick={() => setSavedToast("")} aria-label="Bildirimi kapat"><X size={14} /></button></div>}
    </div>
  );
}

function Metric({ icon: Icon, label, value, change, note, up }: { icon: typeof Wallet; label: string; value: string; change: string; note: string; up: boolean }) {
  return <article className="metric-card"><div className="metric-top"><span>{label}</span><i className="metric-icon"><Icon size={17} strokeWidth={1.8} /></i></div><div className="metric-value">{value}</div><div className="metric-note"><span className={up ? "change-up" : "change-down"}>{up ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{change}</span><span>{note}</span></div><div className={`metric-line ${up ? "line-up" : "line-down"}`}><svg viewBox="0 0 96 20" preserveAspectRatio="none"><path d={up ? "M1 16 C12 15 13 12 21 14 S33 13 39 9 S52 13 60 8 S71 8 78 5 S87 7 95 2" : "M1 4 C12 5 13 8 21 6 S33 8 39 11 S52 8 60 12 S71 12 78 15 S87 13 95 18"} /></svg></div></article>;
}

function CampaignTable({ rows, compact = false }: { rows: Campaign[]; compact?: boolean }) {
  return <div className={`table-scroll ${compact ? "compact-table" : ""}`}><table><thead><tr><th>KAMPANYA</th><th>KANAL</th><th>DURUM</th><th>HARCAMA</th><th>GELİR</th><th>ROAS</th><th /></tr></thead><tbody>{rows.map((c, i) => <tr key={`${c.name}-${i}`}><td><div className="campaign-name-cell"><span className={`campaign-avatar ${c.color}`}>{c.initials}</span><b>{c.name}</b></div></td><td><span className="channel-tag"><span className={`channel-dot ${c.channel.startsWith("Google") ? "google" : c.channel.startsWith("TikTok") ? "tiktok" : c.channel.startsWith("E-posta") ? "email" : "meta"}`} />{c.channel}</span></td><td><span className={`status-pill ${c.status === "Yayında" ? "status-live" : c.status === "Taslak" ? "status-draft" : "status-done"}`}><i />{c.status}</span></td><td>₺{money(c.spend)}</td><td>{c.revenue ? `₺${money(c.revenue)}` : "—"}</td><td>{c.roas ? <b className="roas-value">{c.roas.toFixed(2)}x</b> : "—"}</td><td><button className="icon-button row-more" aria-label={`${c.name} seçenekleri`}><MoreHorizontal size={17} /></button></td></tr>)}{rows.length === 0 && <tr><td className="empty-row" colSpan={7}>Aramanızla eşleşen kampanya bulunamadı.</td></tr>}</tbody></table></div>;
}

function MiniFunnel() {
  const stages = [{ label: "Erişim", count: "248.6K", width: 100, tone: "funnel-blue" }, { label: "Etkileşim", count: "64.2K", width: 78, tone: "funnel-lavender" }, { label: "Ürün ziyareti", count: "18.4K", width: 57, tone: "funnel-yellow" }, { label: "Satın alma", count: "1.284", width: 35, tone: "funnel-green" }];
  return <div className="mini-funnel">{stages.map((s, i) => <div className="mini-funnel-row" key={s.label}><span className="funnel-label">{s.label}</span><div className="funnel-track"><span className={s.tone} style={{ width: `${s.width}%` }} /></div><b>{s.count}</b>{i < stages.length - 1 && <span className="funnel-rate">{["25.8%", "28.7%", "7.0%"][i]}</span>}</div>)}</div>;
}

function ChannelBars() {
  const channels = [{ name: "Instagram · Meta", amount: "₺18.450", width: "78%", tone: "bar-meta", roas: "5,03x" }, { name: "Google Ads", amount: "₺12.300", width: "59%", tone: "bar-google", roas: "5,56x" }, { name: "TikTok Ads", amount: "₺8.750", width: "43%", tone: "bar-tiktok", roas: "4,49x" }];
  return <div className="channel-bars">{channels.map((c) => <div className="channel-bar-row" key={c.name}><div className="channel-bar-label"><span>{c.name}</span><b>{c.amount}</b></div><div className="channel-bar-track"><i className={c.tone} style={{ width: c.width }} /></div><small><TrendingUp size={12} /> {c.roas} ROAS</small></div>)}</div>;
}

function FunnelDetailed() {
  const stages = [{ step: "01", name: "Reklam erişimi", detail: "Reklamınızı gören kişiler", count: "248.620", share: "%100", width: 100, color: "detail-blue" }, { step: "02", name: "İlgilenenler", detail: "Reklamla etkileşime geçenler", count: "64.208", share: "%25,8", width: 82, color: "detail-lilac" }, { step: "03", name: "Ürün sayfası", detail: "Ürün sayfanızı ziyaret edenler", count: "18.420", share: "%7,4", width: 63, color: "detail-yellow" }, { step: "04", name: "Sepete ekleme", detail: "Sepetine ürün ekleyenler", count: "3.716", share: "%1,5", width: 46, color: "detail-orange" }, { step: "05", name: "Satın alma", detail: "Siparişini tamamlayanlar", count: "1.284", share: "%0,5", width: 30, color: "detail-green" }];
  return <div className="detailed-funnel">{stages.map((s, i) => <div className="detailed-funnel-row" key={s.step}><span className="funnel-step">{s.step}</span><div className="detailed-funnel-info"><b>{s.name}</b><small>{s.detail}</small></div><div className="detailed-funnel-track"><span className={s.color} style={{ width: `${s.width}%` }} /></div><strong>{s.count}</strong><span className="funnel-share">{s.share}</span>{i < stages.length - 1 && <div className="funnel-between"><span><ArrowDownRight size={12} /> {i === 0 ? "25,8" : i === 1 ? "28,7" : i === 2 ? "20,2" : "34,6"}% dönüşüm</span></div>}</div>)}</div>;
}

function ChannelComparison() {
  const items = [{ name: "Instagram · Meta", logo: "m", color: "meta-logo", spend: "₺18.450", revenue: "₺92.750", roas: "5,03x", percent: 90, good: "Meta reklamlarınız bu ay en yüksek dönüşüm oranını getirdi." }, { name: "Google Ads", logo: "G", color: "google-logo", spend: "₺12.300", revenue: "₺68.400", roas: "5,56x", percent: 100, good: "En yüksek reklam getirisi Google Ads'te." }, { name: "TikTok Ads", logo: "♪", color: "tiktok-logo", spend: "₺8.750", revenue: "₺39.250", roas: "4,49x", percent: 81, good: "Yeni kitlelerde güçlü erişim sağlıyor." }, { name: "E-posta", logo: "✉", color: "email-logo", spend: "₺4.300", revenue: "₺19.800", roas: "4,60x", percent: 83, good: "Mevcut müşterilerle etkileşimi artırıyor." }];
  return <div className="comparison-list">{items.map((c) => <div className="comparison-row" key={c.name}><div className="comparison-name"><span className={`platform-logo ${c.color}`}>{c.logo}</span><b>{c.name}</b></div><div className="comparison-spend"><small>Harcama</small><b>{c.spend}</b><div className="comparison-track"><i style={{ width: `${c.percent}%` }} /></div></div><div className="comparison-revenue"><small>Gelir</small><b>{c.revenue}</b></div><div className="comparison-roas"><small>ROAS</small><b>{c.roas}</b></div><div className="comparison-note"><span><Sparkles size={13} /></span>{c.good}</div><button className="icon-button"><ExternalLink size={15} /></button></div>)}</div>;
}

function CreativeCard({ kind, tag, title, subtitle, metric, metricLabel, onEdit }: { kind: string; tag: string; title: string; subtitle: string; metric: string; metricLabel: string; onEdit: () => void }) {
  return <article className="creative-card"><div className={`creative-art art-${kind}`}><span className="art-tag">{tag}</span>{kind === "sun" && <><div className="sun-shape" /><div className="sun-orbit" /><span className="art-sticker">yeni<br />sezon</span><span className="art-word">GÜN<br />SENİN.</span><span className="art-brand">atelier / 24</span></>}{kind === "orbit" && <><div className="orbit-circle orbit-one" /><div className="orbit-circle orbit-two" /><div className="orbit-core" /><span className="orbit-copy">Daha çok<br /><b>kendin.</b></span><span className="art-brand">FORM / STUDIO</span></>}{kind === "paper" && <><div className="paper-shape paper-shape-one" /><div className="paper-shape paper-shape-two" /><div className="paper-cup">☕</div><span className="paper-copy">Bir mola,<br />iyi gelir.</span><span className="art-brand">GÜN ARASI</span></>}</div><div className="creative-card-info"><div className="creative-card-title"><div><h3>{title}</h3><p>{subtitle}</p></div><button className="icon-button" onClick={onEdit} aria-label="İçeriği düzenle"><Settings2 size={16} /></button></div><div className="creative-metric"><b>{metric}</b><span>{metricLabel}</span><button onClick={onEdit}>Düzenle <ArrowRight size={13} /></button></div></div></article>;
}

function Modal({ title, subtitle, onClose, children }: { title: string; subtitle: string; onClose: () => void; children: ReactNode }) {
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="icon-button modal-close" onClick={onClose} aria-label="Kapat"><X size={18} /></button><span className="modal-icon"><Megaphone size={19} /></span><h2 id="modal-title">{title}</h2><p>{subtitle}</p>{children}</div></div>;
}
