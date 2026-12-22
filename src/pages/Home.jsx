import { useState, useEffect, useRef, useMemo } from 'react';
import { collection, query, orderBy, getDocs, limit } from 'firebase/firestore';
import { db } from '../firebase';
import ProductCard from '../components/ProductCard';
import PromoBanner from '../components/PromoBanner';
import BuyerDiscovery from '../components/BuyerDiscovery';
import CampaignEditModal from '../components/CampaignEditModal';
import {
    Search,
    PackagePlus,
    ArrowRight,
    X,
    GraduationCap,
    Grid,
    BadgeCheck,
    Tv,
    Smartphone,
    Laptop,
    Shirt,
    HeartHandshake,
    Home as HomeIcon,
    BookOpen,
    Utensils,
    Wrench,
    BedDouble,
    Package,
    TrendingUp,
    ShoppingBag,
    Tag,
    Bell,
    LayoutDashboard,
    Bookmark,
    Heart,
    MessageSquare,
    Globe,
    Download
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import InstallGuideModal from '../components/InstallGuideModal';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { smartMatchesProduct, getSearchRelevance } from '../utils/smartSearch';
import { subscribeToActiveCampaign, DEFAULT_CAMPAIGN, getActiveDiscoveryCollections } from '../utils/campaignService';
import EnableNotificationsBanner from '../components/EnableNotificationsBanner';
import AdCarousel from '../components/AdCarousel';
import { subscribeToActiveAds } from '../utils/adService';
import { INSTITUTIONS, SUPPORTED_SCHOOL, DEFAULT_CAMPUS } from '../data/institutions';
import CampusSwitcher from '../components/CampusSwitcher';
import ChristmasLogoMark, { MerryChristmasBadge } from '../components/ChristmasLogoMark';

const CATEGORIES = [
    { key: 'all', label: 'All', Icon: Grid },
    { key: 'verified', label: 'Verified', Icon: BadgeCheck },
    { key: 'Electronics', label: 'Tech', Icon: Tv },
    { key: 'Phones & Tablets', label: 'Phones', Icon: Smartphone },
    { key: 'Computing', label: 'Laptops', Icon: Laptop },
    { key: 'Fashion', label: 'Fashion', Icon: Shirt },
    { key: 'Health & Beauty', label: 'Beauty', Icon: HeartHandshake },
    { key: 'Home & Kitchen', label: 'Home', Icon: HomeIcon },
    { key: 'Books & Stationery', label: 'Books', Icon: BookOpen },
    { key: 'Food & Groceries', label: 'Food', Icon: Utensils },
    { key: 'Services', label: 'Services', Icon: Wrench },
    { key: 'Hostels & Rooms', label: 'Housing', Icon: BedDouble },
    { key: 'Other', label: 'Other', Icon: Package },
];

const Home = () => {
    const { isAuthenticated, isSeller, currentUser, userName, isAdmin, enableNotifications, userSchoolName } = useAuth();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [verifiedOnly, setVerifiedOnly] = useState(false);
    const [showInstallGuide, setShowInstallGuide] = useState(false);
    const [campaign, setCampaign] = useState(DEFAULT_CAMPAIGN);
    const [showAdminModal, setShowAdminModal] = useState(false);
    const [activeCollectionKey, setActiveCollectionKey] = useState(null);
    const [sponsoredAds, setSponsoredAds] = useState([]);
    const productsRef = useRef(null);
    const location = useLocation();

    const [selectedCampus, setSelectedCampus] = useState(() => {
        const params = new URLSearchParams(window.location.search);
        const querySchool = params.get('school');
        if (querySchool) return querySchool;
        return localStorage.getItem('marketu_selected_campus') || userSchoolName || DEFAULT_CAMPUS;
    });

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const querySchool = params.get('school');
        if (querySchool) {
            setSelectedCampus(querySchool);
            localStorage.setItem('marketu_selected_campus', querySchool);
        } else if (userSchoolName && userSchoolName !== DEFAULT_CAMPUS) {
            const saved = localStorage.getItem('marketu_selected_campus');
            if (!saved || saved === DEFAULT_CAMPUS) {
                setSelectedCampus(userSchoolName);
                localStorage.setItem('marketu_selected_campus', userSchoolName);
            }
        }
    }, [location.search, userSchoolName]);

    const handleSelectCampus = (campusName) => {
        setSelectedCampus(campusName);
        localStorage.setItem('marketu_selected_campus', campusName);
    };

    const adSchool = (selectedCampus !== DEFAULT_CAMPUS ? selectedCampus : userSchoolName) || SUPPORTED_SCHOOL;

    const [showDownloadPrompt, setShowDownloadPrompt] = useState(() => {
        return localStorage.getItem('hideDownloadPrompt') !== 'true';
    });

    const dismissDownloadPrompt = () => {
        setShowDownloadPrompt(false);
        localStorage.setItem('hideDownloadPrompt', 'true');
    };

    const handleCategoryClick = (key) => {
        setActiveCollectionKey(null);
        if (key === 'verified') {
            setCategoryFilter('all');
            setVerifiedOnly(true);
        } else {
            setCategoryFilter(key);
            setVerifiedOnly(false);
        }
    };

    useEffect(() => {
        const unsub = subscribeToActiveCampaign((activeCamp) => {
            setCampaign(activeCamp);
        });
        return () => unsub && unsub();
    }, []);

    // Paid sponsored banners targeted at the viewer's campus
    useEffect(() => {
        const unsub = subscribeToActiveAds(adSchool, setSponsoredAds);
        return () => unsub && unsub();
    }, [adSchool]);

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                const q = query(
                    collection(db, 'products'),
                    orderBy('createdAt', 'desc'),
                    limit(2000)
                );
                const querySnapshot = await getDocs(q);
                setProducts(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            } catch (error) {
                console.error("Error fetching products:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    const discoveryCollections = getActiveDiscoveryCollections(products);

    const handleSelectCollection = (col) => {
        if (activeCollectionKey === col.key) {
            setActiveCollectionKey(null);
            setCategoryFilter('all');
        } else {
            setActiveCollectionKey(col.key);
            if (col.categories && col.categories.length === 1) {
                setCategoryFilter(col.categories[0]);
            } else {
                setCategoryFilter('all');
            }
            if (productsRef.current) {
                productsRef.current.scrollIntoView({ behavior: 'smooth' });
            }
        }
    };

    const handleBannerCtaClick = () => {
        if (campaign?.ctaTarget && campaign.ctaTarget !== 'resumption') {
            setCategoryFilter(campaign.ctaTarget);
            setActiveCollectionKey(null);
        } else {
            const firstCol = discoveryCollections[0];
            if (firstCol) {
                handleSelectCollection(firstCol);
            } else {
                setCategoryFilter('Fashion');
            }
        }
        if (productsRef.current) {
            productsRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    };

    // Filter products by selected campus or regional cluster (Delta / Edo)
    const campusProducts = useMemo(() => {
        if (!selectedCampus || selectedCampus === DEFAULT_CAMPUS) {
            return products;
        }
        if (selectedCampus === 'Delta State Campuses' || selectedCampus === 'Edo State Campuses') {
            const targetState = selectedCampus.startsWith('Delta') ? 'Delta' : 'Edo';
            const stateSchoolNames = new Set(
                INSTITUTIONS.filter(i => i.state === targetState).map(i => i.name)
            );
            return products.filter(product => {
                const sch = product.schoolName || SUPPORTED_SCHOOL;
                return stateSchoolNames.has(sch);
            });
        }
        return products.filter(product => {
            if (product.schoolName) {
                return product.schoolName === selectedCampus;
            }
            // Fallback for legacy products without a schoolName: associate with Western Delta University
            return selectedCampus === SUPPORTED_SCHOOL;
        });
    }, [products, selectedCampus]);

    const filteredProducts = useMemo(() => {
        const query = searchTerm.trim();
        const hasSearch = Boolean(query);

        return campusProducts.filter(product => {
            const matchesSearch = hasSearch ? smartMatchesProduct(product, query) : true;
            if (!matchesSearch) return false;
            
            let matchesCollection = true;
            if (activeCollectionKey) {
                const activeCol = discoveryCollections.find(c => c.key === activeCollectionKey);
                if (activeCol && activeCol.filterFn) {
                    matchesCollection = activeCol.filterFn(product);
                }
            }

            const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
            const matchesVerified = !verifiedOnly || Boolean(product.sellerVerified) === true;
            return matchesCategory && matchesVerified && matchesCollection;
        }).sort((a, b) => {
            if (hasSearch) {
                const scoreA = getSearchRelevance(a, query);
                const scoreB = getSearchRelevance(b, query);
                if (scoreB !== scoreA) {
                    return scoreB - scoreA;
                }
            }
            return (b.views || 0) - (a.views || 0);
        });
    }, [campusProducts, searchTerm, activeCollectionKey, discoveryCollections, categoryFilter, verifiedOnly]);

    const firstName = (currentUser?.displayName || userName)?.split(' ')[0] || 'there';

    return (
        <div className="market-page">
            {/* Public Enable Notifications Banner — shown to logged-in buyers */}
            {isAuthenticated && (
                <EnableNotificationsBanner onAllow={enableNotifications} />
            )}
            <div className="market-hero">
                <div className="market-hero-inner container">
                    {/* ── Top row: greeting + live badge ── */}
                    <div className="market-hero-top">
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                                <ChristmasLogoMark size={34} />
                                <h1 className="market-greeting">
                                    {isAuthenticated ? `Hey, ${firstName} 👋` : 'Market-U'}
                                </h1>
                                <MerryChristmasBadge />
                                {/* Role tag */}
                                {isAuthenticated && (
                                    <span style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '0.3rem',
                                        fontSize: '0.7rem',
                                        fontWeight: '800',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.05em',
                                        padding: '0.2rem 0.6rem',
                                        borderRadius: 'var(--radius-full)',
                                        background: isSeller
                                            ? 'linear-gradient(135deg, #2563EB, #60A5FA)'
                                            : 'linear-gradient(135deg, #10B981, #06B6D4)',
                                        color: 'white',
                                        boxShadow: isSeller
                                            ? '0 2px 8px rgba(37,99,235,0.3)'
                                            : '0 2px 8px rgba(16,185,129,0.3)',
                                    }}>
                                        {isSeller ? <><Tag size={11} /> Seller</> : <><ShoppingBag size={11} /> Buyer</>}
                                    </span>
                                )}
                            </div>
                            <p className="market-subtitle">
                                {!isAuthenticated
                                    ? 'Buy, sell & discover on campus'
                                    : isSeller
                                    ? 'Manage your store or browse the market'
                                    : 'Find what you need, from laptops to fashion'}
                            </p>
                        </div>
                        <div className="live-badge">
                            <span className="live-badge-dot" />
                            Live
                        </div>
                    </div>

                    {/* ── Guest signup prompt ── */}
                    {!isAuthenticated && (
                        <div className="guest-startup-prompt animate-fade-in-up" style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '0.75rem',
                            marginBottom: '1.25rem',
                        }}>
                            <Link to="/register?role=buyer" className="btn btn-primary" style={{ justifyContent: 'center', fontSize: '0.875rem' }}>
                                <ShoppingBag size={16} /> Buy
                            </Link>
                            <Link to="/register?role=seller" className="btn btn-secondary" style={{ justifyContent: 'center', fontSize: '0.875rem' }}>
                                <Tag size={16} /> Sell
                            </Link>
                        </div>
                    )}

                    {/* ── Seller quick actions ── */}
                    {isAuthenticated && isSeller && (
                        <div className="animate-fade-in-up" style={{ display: 'flex', gap: '0.625rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
                            <Link to="/add-product" className="btn btn-primary" style={{ fontSize: '0.8125rem', padding: '0.45rem 1rem', borderRadius: 'var(--radius-full)' }}>
                                + Post Item
                            </Link>
                            <Link to="/notifications" className="btn btn-secondary" style={{ fontSize: '0.8125rem', padding: '0.45rem 1rem', borderRadius: 'var(--radius-full)' }}>
                                <Bell size={14} /> Alerts
                            </Link>
                            <Link to="/dashboard" className="btn btn-secondary" style={{ fontSize: '0.8125rem', padding: '0.45rem 1rem', borderRadius: 'var(--radius-full)' }}>
                                <LayoutDashboard size={14} /> Dashboard
                            </Link>
                        </div>
                    )}

                    {/* ── Buyer quick actions ── */}
                    {isAuthenticated && !isSeller && (
                        <div className="animate-fade-in-up" style={{ display: 'flex', gap: '0.625rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
                            <Link to="/saved" className="btn btn-secondary" style={{ fontSize: '0.8125rem', padding: '0.45rem 1rem', borderRadius: 'var(--radius-full)' }}>
                                <Bookmark size={14} /> Saved
                            </Link>
                            <Link to="/notifications" className="btn btn-secondary" style={{ fontSize: '0.8125rem', padding: '0.45rem 1rem', borderRadius: 'var(--radius-full)' }}>
                                <Heart size={14} /> Activity
                            </Link>
                            <Link to="/dashboard" className="btn btn-primary" style={{ fontSize: '0.8125rem', padding: '0.45rem 1rem', borderRadius: 'var(--radius-full)' }}>
                                <Tag size={14} /> Start Selling
                            </Link>
                        </div>
                    )}

                    {/* ── Campus Marketplace Switcher ── */}
                    <CampusSwitcher
                        selectedCampus={selectedCampus}
                        onSelectCampus={handleSelectCampus}
                    />

                    {/* ── Regional Cluster Quick Pills (Delta / Edo / All Campuses) ── */}
                    <div className="hide-scrollbar" style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        overflowX: 'auto',
                        marginBottom: '0.85rem',
                        paddingBottom: '0.15rem'
                    }}>
                        {userSchoolName && (
                            <button
                                type="button"
                                onClick={() => handleSelectCampus(userSchoolName)}
                                style={{
                                    padding: '0.32rem 0.75rem',
                                    borderRadius: '99px',
                                    fontSize: '0.73rem',
                                    fontWeight: 800,
                                    whiteSpace: 'nowrap',
                                    border: selectedCampus === userSchoolName ? 'none' : '1px solid var(--border)',
                                    background: selectedCampus === userSchoolName ? 'var(--primary)' : 'var(--surface-elevated)',
                                    color: selectedCampus === userSchoolName ? '#fff' : 'var(--text-secondary)',
                                    cursor: 'pointer'
                                }}
                            >
                                My Campus ({INSTITUTIONS.find(i => i.name === userSchoolName)?.short || userSchoolName.split(' ')[0]})
                            </button>
                        )}
                        {[
                            { key: 'Delta State Campuses', label: 'Delta State Cluster (8 Schools)' },
                            { key: 'Edo State Campuses', label: 'Edo State Cluster (Benin)' },
                            { key: DEFAULT_CAMPUS, label: 'All 10+ Campuses' },
                        ].map(cluster => {
                            const active = selectedCampus === cluster.key;
                            return (
                                <button
                                    key={cluster.key}
                                    type="button"
                                    onClick={() => handleSelectCampus(cluster.key)}
                                    style={{
                                        padding: '0.32rem 0.75rem',
                                        borderRadius: '99px',
                                        fontSize: '0.73rem',
                                        fontWeight: 700,
                                        whiteSpace: 'nowrap',
                                        border: active ? 'none' : '1px solid var(--border)',
                                        background: active ? 'var(--primary)' : 'var(--surface-elevated)',
                                        color: active ? '#fff' : 'var(--text-secondary)',
                                        cursor: 'pointer'
                                    }}
                                >
                                    {cluster.label}
                                </button>
                            );
                        })}
                    </div>

                    {/* ── Search bar (visible for all) ── */}
                    <div className="market-search-wrap">
                        <Search size={20} className="market-search-icon" />
                        <input
                            type="text"
                            placeholder="Search products, fashion, electronics…"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="market-search-input search-input-focus"
                        />
                        {searchTerm && (
                            <button className="market-search-clear" onClick={() => setSearchTerm('')}>
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    {/* ── Category filter chips ── */}
                    <div className="market-filters hide-scrollbar">
                        {CATEGORIES.map((cat) => {
                            const { key, label } = cat;
                            const isActive = key === 'verified' ? verifiedOnly : categoryFilter === key && !verifiedOnly;
                            return (
                                <button
                                    key={key}
                                    onClick={() => handleCategoryClick(key)}
                                    className={`filter-chip ${isActive ? 'filter-chip--active' : ''}`}
                                >
                                    <cat.Icon size={15} /> {label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>


            <div className="container market-body" ref={productsRef}>
                {/* ── WDU Order Food Banner (Outside Food Vendors for Western Delta University) ── */}
                {(!searchTerm && (selectedCampus === DEFAULT_CAMPUS || selectedCampus === 'Delta State Campuses' || selectedCampus.toLowerCase().includes('western delta'))) && (
                    <Link
                        to="/order-food"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '1rem',
                            flexWrap: 'wrap',
                            padding: '1rem 1.25rem',
                            marginBottom: '1.15rem',
                            borderRadius: 'var(--radius-2xl)',
                            background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.14) 0%, rgba(217, 119, 6, 0.08) 100%)',
                            border: '1.5px solid rgba(245, 158, 11, 0.4)',
                            textDecoration: 'none',
                            color: 'var(--text)',
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0 }}>
                            <div style={{
                                width: '44px',
                                height: '44px',
                                borderRadius: '14px',
                                background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                                color: '#fff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                boxShadow: '0 4px 12px rgba(217, 119, 6, 0.35)',
                            }}>
                                <Utensils size={22} />
                            </div>
                            <div style={{ minWidth: 0 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                                    <span style={{ fontWeight: 900, fontSize: '0.98rem' }}>Something Big is Coming Soon to WDU</span>
                                    <span style={{ fontSize: '0.68rem', fontWeight: 800, padding: '0.15rem 0.5rem', borderRadius: '999px', background: 'rgba(245, 158, 11, 0.2)', color: '#B45309' }}>
                                        COMING SOON • NEXT YEAR
                                    </span>
                                </div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                                    Western Delta University students — get ready! Outside campus food delivery &amp; more is launching next year.
                                </div>
                            </div>
                        </div>
                        <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            padding: '0.55rem 1rem',
                            borderRadius: 'var(--radius-full)',
                            background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                            color: '#fff',
                            fontSize: '0.82rem',
                            fontWeight: 800,
                            flexShrink: 0,
                        }}>
                            Sneak Peek <ArrowRight size={15} />
                        </span>
                    </Link>
                )}

                {/* ── Promotional Campaign Banner (School Resumption / Admin-managed) ── */}
                {(!searchTerm && categoryFilter === 'all' && !verifiedOnly && !activeCollectionKey) && (
                    <AdCarousel
                        ads={sponsoredAds}
                        campaignSlide={
                            <PromoBanner
                                campaign={campaign}
                                products={products}
                                isAdmin={isAdmin}
                                onOpenAdminModal={() => setShowAdminModal(true)}
                                onCtaClick={handleBannerCtaClick}
                            />
                        }
                    />
                )}

                {/* ── Buyer Discovery Section ("Getting ready for campus?") ── */}
                {(!searchTerm && !verifiedOnly) && (
                    <BuyerDiscovery
                        collections={discoveryCollections}
                        activeCollectionKey={activeCollectionKey}
                        onSelectCollection={handleSelectCollection}
                    />
                )}

                {/* ── Active Collection Bar Indicator ── */}
                {activeCollectionKey && (
                    <div className="active-collection-bar animate-fade-in-up" style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.875rem 1.25rem',
                        background: 'var(--surface-elevated)',
                        border: '1.5px solid var(--primary)',
                        borderRadius: 'var(--radius-xl)',
                        marginBottom: '2rem',
                        boxShadow: 'var(--shadow-sm)',
                        flexWrap: 'wrap',
                        gap: '0.75rem'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ fontSize: '1.25rem' }}>
                                {discoveryCollections.find(c => c.key === activeCollectionKey)?.emoji}
                            </span>
                            <div>
                                <div style={{ fontWeight: 800, fontSize: '0.9375rem', color: 'var(--text)' }}>
                                    Showing &quot;{discoveryCollections.find(c => c.key === activeCollectionKey)?.title}&quot; Collection
                                </div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                    {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'} available
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={() => { setActiveCollectionKey(null); setCategoryFilter('all'); }}
                            className="btn btn-secondary"
                            style={{ fontSize: '0.8125rem', padding: '0.4rem 1rem' }}
                        >
                            Show All Products
                        </button>
                    </div>
                )}

                {showDownloadPrompt && (
                    <div className="download-banner animate-fade-in-up">
                        <button onClick={dismissDownloadPrompt} className="download-banner-close" aria-label="Dismiss">
                            <X size={18} />
                        </button>
                        <div className="download-banner-icon">
                            <Download size={22} />
                        </div>
                        <div className="download-banner-text">
                            <h3>{isSeller ? 'Manage your store on the go' : 'Get the MarketU app'}</h3>
                            <p>{isSeller ? 'Track views, reply faster, and never miss a buyer.' : 'Faster browsing and instant drop notifications.'}</p>
                        </div>
                        <button className="btn btn-primary download-banner-btn" onClick={() => setShowInstallGuide(true)}>
                            Install App
                        </button>
                    </div>
                )}

                {loading ? (
                    <div className="market-section">
                        <div className="market-section-header">
                            <Skeleton style={{ height: 28, width: 200 }} />
                        </div>
                        <div className="grid grid-cols-4">
                            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                                <div key={n} className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                                    <div style={{ paddingTop: '100%', width: '100%', position: 'relative' }}>
                                        <Skeleton style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 0 }} />
                                    </div>
                                    <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                        <Skeleton style={{ height: 20, width: '80%' }} />
                                        <Skeleton style={{ height: 16, width: '50%' }} />
                                        <Skeleton style={{ height: 40, borderRadius: 99, marginTop: 8 }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    selectedCampus !== DEFAULT_CAMPUS && campusProducts.length === 0 ? (
                        <div className="empty-state" style={{ padding: '3.5rem 1.5rem', background: 'var(--surface-elevated)', borderRadius: 'var(--radius-2xl)', border: '1.5px solid var(--border)' }}>
                            <div className="empty-state-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
                                <GraduationCap size={40} />
                            </div>
                            <h3 style={{ fontSize: '1.35rem', fontWeight: '900', marginBottom: '0.4rem' }}>
                                No listings at {selectedCampus} yet!
                            </h3>
                            <p style={{ maxWidth: '460px', margin: '0 auto 1.75rem', color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: '1.5' }}>
                                Be the first student seller at your institution to post an item. Items sell fast to students on your campus!
                            </p>
                            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                                <Link to={`/add-product?school=${encodeURIComponent(selectedCampus)}`} className="btn btn-primary" style={{ padding: '0.65rem 1.25rem' }}>
                                    + Post First Item at {selectedCampus.split(' ')[0]}
                                </Link>
                                <button onClick={() => handleSelectCampus(DEFAULT_CAMPUS)} className="btn btn-secondary" style={{ padding: '0.65rem 1.25rem' }}>
                                    Browse All Campuses
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="empty-state">
                            <div className="empty-state-icon">
                                <PackagePlus size={36} />
                            </div>
                            <h3>Nothing here yet</h3>
                            <p>Try different keywords or browse all categories to see what&apos;s available on campus.</p>
                            <button onClick={() => { setSearchTerm(''); setCategoryFilter('all'); setVerifiedOnly(false); }} className="btn btn-primary">
                                Clear filters
                            </button>
                        </div>
                    )
                ) : categoryFilter === 'all' && !searchTerm && !verifiedOnly ? (
                    <div className="category-swimlanes">
                        {/* ── Campus Gist & Across Campuses Discovery Strip ── */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '1rem',
                            padding: '1rem 1.25rem',
                            marginBottom: '2rem',
                            borderRadius: 'var(--radius-2xl)',
                            background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.08) 0%, rgba(59, 130, 246, 0.05) 100%)',
                            border: '1.5px solid rgba(37, 99, 235, 0.22)',
                            flexWrap: 'wrap'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{
                                    width: '42px',
                                    height: '42px',
                                    borderRadius: '12px',
                                    background: 'var(--gradient-primary)',
                                    color: 'white',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)'
                                }}>
                                    <MessageSquare size={20} />
                                </div>
                                <div>
                                    <div style={{ fontWeight: 900, fontSize: '0.95rem', color: 'var(--text)' }}>
                                        Market-U Gist is Live
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                        Product reviews, anonymous confessions, campus polls & student banter
                                    </div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                <Link
                                    to="/gist"
                                    className="btn btn-primary"
                                    style={{
                                        fontSize: '0.78rem',
                                        padding: '0.45rem 1rem',
                                        borderRadius: 'var(--radius-full)'
                                    }}
                                >
                                    <MessageSquare size={14} /> Your Campus Gist
                                </Link>
                                <Link
                                    to="/gist?scope=across"
                                    className="btn btn-secondary"
                                    style={{
                                        fontSize: '0.78rem',
                                        padding: '0.45rem 1rem',
                                        borderRadius: 'var(--radius-full)'
                                    }}
                                >
                                    <Globe size={14} /> Across Campuses
                                </Link>
                            </div>
                        </div>

                        {/* ── Popular Campus Picks Swimlane ── */}
                        {(() => {
                            const hotDrops = [...campusProducts]
                                .filter(p => p.stock === undefined || p.stock === null || parseInt(p.stock, 10) > 0)
                                .sort((a, b) => ((b.views || 0) * 2 + (b.sellerVerified ? 15 : 0)) - ((a.views || 0) * 2 + (a.sellerVerified ? 15 : 0)))
                                .slice(0, 8);
                            if (hotDrops.length === 0) return null;
                            return (
                                <div className="market-section">
                                    <div className="market-section-header">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                                            <TrendingUp size={20} style={{ color: 'var(--primary)' }} />
                                            <div>
                                                <h2 className="market-section-title" style={{ margin: 0 }}>
                                                    Popular on Campus
                                                </h2>
                                                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                                                    Most-viewed items students are checking out right now
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="swimlane hide-scrollbar">
                                        {hotDrops.map((product, index) => (
                                            <div className="swimlane-item" key={`hot_${product.id}`}>
                                                <ProductCard product={product} index={index} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })()}

                        {/* Verified Sellers Swimlane */}
                        {(() => {
                            const verifiedProducts = campusProducts.filter(p => p.sellerVerified).sort((a, b) => (b.views || 0) - (a.views || 0));
                            if (verifiedProducts.length === 0) return null;
                            return (
                                <div className="market-section">
                                    <div className="market-section-header">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <BadgeCheck size={20} style={{ color: 'var(--primary)' }} />
                                            <h2 className="market-section-title">Verified Sellers</h2>
                                        </div>
                                        <button className="market-section-link" onClick={() => handleCategoryClick('verified')}>
                                            View all <ArrowRight size={14} />
                                        </button>
                                    </div>
                                    <div className="swimlane hide-scrollbar">
                                        {verifiedProducts.slice(0, 8).map((product, index) => (
                                            <div className="swimlane-item" key={product.id}>
                                                <ProductCard product={product} index={index} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })()}

                        {/* Standard Categories Swimlanes */}
                        {CATEGORIES.filter(c => c.key !== 'all' && c.key !== 'verified').map(category => {
                            const categoryProducts = campusProducts.filter(p => p.category === category.key).sort((a, b) => (b.views || 0) - (a.views || 0));
                            if (categoryProducts.length === 0) return null;
                            
                            return (
                                <div className="market-section" key={category.key}>
                                    <div className="market-section-header">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <category.Icon size={20} style={{ color: 'var(--primary)' }} />
                                            <h2 className="market-section-title">{category.label}</h2>
                                        </div>
                                        <button className="market-section-link" onClick={() => handleCategoryClick(category.key)}>
                                            View all <ArrowRight size={14} />
                                        </button>
                                    </div>
                                    <div className="swimlane hide-scrollbar">
                                        {categoryProducts.slice(0, 8).map((product, index) => (
                                            <div className="swimlane-item" key={product.id}>
                                                <ProductCard product={product} index={index} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}

                        {/* Unmapped / Other Products Catch-all */}
                        {(() => {
                            const knownKeys = CATEGORIES.map(c => c.key);
                            const otherProducts = campusProducts.filter(p => !knownKeys.includes(p.category) && p.category !== 'verified').sort((a, b) => (b.views || 0) - (a.views || 0));
                            if (otherProducts.length === 0) return null;
                            return (
                                <div className="market-section">
                                    <div className="market-section-header">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <Package size={20} style={{ color: 'var(--primary)' }} />
                                            <h2 className="market-section-title">More Campus Discoveries</h2>
                                        </div>
                                    </div>
                                    <div className="swimlane hide-scrollbar">
                                        {otherProducts.slice(0, 8).map((product, index) => (
                                            <div className="swimlane-item" key={product.id}>
                                                <ProductCard product={product} index={index} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })()}

                        {/* Nearby Campuses in Delta & Edo Cluster Swimlane (when viewing a single school) */}
                        {(() => {
                            if (!selectedCampus || selectedCampus === DEFAULT_CAMPUS || selectedCampus.endsWith('Campuses')) {
                                return null;
                            }
                            const nearbyItems = products
                                .filter(p => (p.schoolName || SUPPORTED_SCHOOL) !== selectedCampus)
                                .slice(0, 8);
                            if (nearbyItems.length === 0) return null;
                            return (
                                <div className="market-section">
                                    <div className="market-section-header">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <Globe size={20} style={{ color: 'var(--primary)' }} />
                                            <div>
                                                <h2 className="market-section-title" style={{ margin: 0 }}>
                                                    From Nearby Campuses (Delta &amp; Edo)
                                                </h2>
                                                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                                                    Active deals from other universities in our regional cluster
                                                </span>
                                            </div>
                                        </div>
                                        <button className="market-section-link" onClick={() => handleSelectCampus(DEFAULT_CAMPUS)}>
                                            All campuses <ArrowRight size={14} />
                                        </button>
                                    </div>
                                    <div className="swimlane hide-scrollbar">
                                        {nearbyItems.map((product, index) => (
                                            <div className="swimlane-item" key={`nearby_${product.id}`}>
                                                <ProductCard product={product} index={index} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })()}
                    </div>
                ) : (
                    // Search / Filtered Grid View
                    <div className="market-section">
                        <div className="market-section-header">
                            <h2 className="market-section-title">
                                {categoryFilter === 'all' ? 'Search results' : (CATEGORIES.find(c => c.key === categoryFilter)?.label || categoryFilter)}
                            </h2>
                            <span className="market-count">{filteredProducts.length} items</span>
                        </div>
                        <div className="grid grid-cols-4">
                            {filteredProducts.map((product, index) => (
                                <ProductCard key={product.id} product={product} index={index} />
                            ))}
                        </div>
                    </div>
                )}

                {!isAuthenticated && (
                    <div className="guest-cta">
                        <Link to="/register" className="guest-cta-inner">
                            <div className="guest-cta-content">
                                <p className="guest-cta-title">Join 500+ students on MarketU</p>
                                <p className="guest-cta-sub">Buy, sell, and connect on campus</p>
                            </div>
                            <div className="guest-cta-arrow">
                                <ArrowRight size={20} />
                            </div>
                        </Link>
                    </div>
                )}
            </div>

            <InstallGuideModal isOpen={showInstallGuide} onClose={() => setShowInstallGuide(false)} />
            <CampaignEditModal
                isOpen={showAdminModal}
                onClose={() => setShowAdminModal(false)}
                currentCampaign={campaign}
            />

            <style>{`
                .market-page {
                    background: var(--bg);
                }

                .market-hero {
                    background: var(--nav-bg);
                    backdrop-filter: blur(20px);
                    -webkit-backdrop-filter: blur(20px);
                    border-bottom: 1px solid var(--border);
                    padding: 1.5rem 0 1.25rem;
                }

                @media (max-width: 640px) {
                    .market-hero {
                        padding: 1rem 0 0.875rem;
                    }
                }

                .market-hero-inner {
                    padding: 0 1.5rem;
                }

                @media (max-width: 640px) {
                    .market-hero-inner {
                        padding: 0 1rem;
                    }
                }

                .market-hero-top {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    margin-bottom: 1.25rem;
                    gap: 0.75rem;
                }

                .market-greeting {
                    font-family: var(--font-display);
                    font-size: 1.5rem;
                    font-weight: 800;
                    letter-spacing: -0.03em;
                    margin: 0;
                    color: var(--text);
                }

                @media (max-width: 640px) {
                    .market-greeting {
                        font-size: 1.25rem;
                    }
                }

                .market-subtitle {
                    color: var(--text-secondary);
                    font-size: 0.875rem;
                    margin: 0.25rem 0 0;
                    font-weight: 500;
                }

                @media (max-width: 640px) {
                    .market-subtitle {
                        font-size: 0.8125rem;
                    }
                }

                .live-badge {
                    display: flex;
                    align-items: center;
                    gap: 0.375rem;
                    background: rgba(16, 185, 129, 0.1);
                    padding: 0.375rem 0.75rem;
                    border-radius: var(--radius-full);
                    border: 1px solid rgba(16, 185, 129, 0.2);
                    font-size: 0.75rem;
                    font-weight: 700;
                    color: var(--secondary);
                    flex-shrink: 0;
                }

                .live-badge-dot {
                    width: 6px; height: 6px;
                    background: var(--secondary);
                    border-radius: 50%;
                    animation: pulse-live 2s ease-in-out infinite;
                }

                @keyframes pulse-live {
                    0%, 100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.5); }
                    50% { box-shadow: 0 0 0 5px rgba(16, 185, 129, 0); }
                }

                .market-search-wrap {
                    position: relative;
                    margin-bottom: 1rem;
                }

                .market-search-icon {
                    position: absolute;
                    top: 50%;
                    left: 1.125rem;
                    transform: translateY(-50%);
                    color: var(--text-tertiary);
                    pointer-events: none;
                }

                .market-search-input {
                    width: 100%;
                    padding: 0.9375rem 1rem 0.9375rem 3.25rem;
                    font-size: 0.9375rem;
                    font-weight: 500;
                    background: var(--surface-elevated);
                    border: 1.5px solid var(--border);
                    border-radius: var(--radius-full);
                    color: var(--text);
                    outline: none;
                    transition: all 0.2s ease;
                }

                @media (max-width: 640px) {
                    .market-search-input {
                        padding: 0.75rem 1rem 0.75rem 2.85rem;
                        font-size: 0.875rem;
                    }
                    .market-search-icon {
                        left: 1rem;
                    }
                }

                .market-search-clear {
                    position: absolute;
                    top: 50%;
                    right: 1.125rem;
                    transform: translateY(-50%);
                    color: var(--text-tertiary);
                    padding: 0.25rem;
                    border-radius: 50%;
                    transition: all 0.2s;
                }

                .market-search-clear:hover {
                    color: var(--text);
                    background: var(--surface);
                }

                .market-filters {
                    display: flex;
                    gap: 0.5rem;
                    overflow-x: auto;
                    padding-bottom: 0.25rem;
                }

                @media (max-width: 640px) {
                    .market-filters {
                        margin: 0 -1rem;
                        padding: 0 1rem 0.35rem;
                        scroll-padding: 1rem;
                    }
                }

                .filter-chip {
                    display: flex;
                    align-items: center;
                    gap: 0.375rem;
                    padding: 0.5rem 1rem;
                    border-radius: var(--radius-full);
                    border: 1.5px solid var(--border);
                    background: var(--surface-elevated);
                    color: var(--text);
                    font-weight: 600;
                    font-size: 0.8125rem;
                    white-space: nowrap;
                    transition: all 0.2s ease;
                    cursor: pointer;
                }

                @media (max-width: 640px) {
                    .filter-chip {
                        padding: 0.4rem 0.8rem;
                        font-size: 0.75rem;
                    }
                }

                .filter-chip:hover {
                    border-color: var(--primary);
                    color: var(--primary);
                }

                .filter-chip--active {
                    background: var(--gradient-primary);
                    border-color: transparent;
                    color: white;
                    box-shadow: 0 4px 12px var(--primary-glow);
                }

                .market-body {
                    padding: 1.25rem 1.5rem 1rem;
                }

                @media (max-width: 640px) {
                    .market-body {
                        padding: 0.875rem 1rem 0.75rem;
                    }
                }

                .download-banner {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    padding: 1.25rem 1.5rem;
                    background: var(--surface-elevated);
                    border: 1px solid var(--border);
                    border-radius: var(--radius-xl);
                    margin-bottom: 2rem;
                    position: relative;
                    flex-wrap: wrap;
                }

                .download-banner-close {
                    position: absolute;
                    top: 0.75rem;
                    right: 0.75rem;
                    color: var(--text-tertiary);
                    padding: 0.25rem;
                    opacity: 0.6;
                    transition: opacity 0.2s;
                }
                .download-banner-close:hover { opacity: 1; }

                .download-banner-icon {
                    width: 44px; height: 44px;
                    border-radius: 12px;
                    background: var(--primary-light);
                    color: var(--primary);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                }

                .download-banner-text h3 {
                    font-weight: 700;
                    font-size: 0.9375rem;
                    margin: 0 0 0.125rem;
                }

                .download-banner-text p {
                    color: var(--text-secondary);
                    font-size: 0.8125rem;
                    margin: 0;
                }

                .download-banner-btn {
                    margin-left: auto;
                    font-size: 0.8125rem;
                    padding: 0.5rem 1.25rem;
                }

                .market-section {
                    margin-bottom: 2rem;
                }

                .market-section:last-child {
                    margin-bottom: 0.5rem;
                }

                @media (max-width: 640px) {
                    .market-section {
                        margin-bottom: 1.5rem;
                    }
                }

                .market-section-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-bottom: 1.25rem;
                }

                @media (max-width: 640px) {
                    .market-section-header {
                        margin-bottom: 0.875rem;
                    }
                }

                .market-section-title {
                    font-family: var(--font-display);
                    font-size: 1.25rem;
                    font-weight: 800;
                    letter-spacing: -0.02em;
                    margin: 0;
                }

                @media (max-width: 640px) {
                    .market-section-title {
                        font-size: 1.1rem;
                    }
                }

                .market-section-link {
                    display: flex;
                    align-items: center;
                    gap: 0.35rem;
                    background: none;
                    border: none;
                    color: var(--primary);
                    font-weight: 700;
                    font-size: 0.875rem;
                    cursor: pointer;
                    padding: 0.25rem 0;
                }
                .market-section-link:hover { text-decoration: underline; }

                .market-count {
                    font-size: 0.8125rem;
                    font-weight: 600;
                    color: var(--text-tertiary);
                    background: var(--surface);
                    padding: 0.3rem 0.75rem;
                    border-radius: var(--radius-full);
                }

                .swimlane {
                    display: flex;
                    gap: 1rem;
                    overflow-x: auto;
                    padding-bottom: 1rem;
                    scroll-snap-type: x mandatory;
                    scroll-padding-left: 1.5rem;
                    /* Adjust negative margins to allow card shadows to render */
                    margin: -0.5rem -1.5rem 0;
                    padding: 0.5rem 1.5rem 1rem;
                }

                .swimlane-item {
                    flex: 0 0 calc(25% - 0.75rem);
                    scroll-snap-align: start;
                    min-width: 0;
                }

                @media (max-width: 1024px) {
                    .swimlane-item { flex: 0 0 calc(33.333% - 0.666rem); }
                }

                @media (max-width: 768px) {
                    .swimlane {
                        margin: -0.5rem -1rem 0;
                        padding: 0.5rem 1rem 1rem;
                        scroll-padding-left: 1rem;
                        gap: 0.85rem;
                    }
                    .swimlane-item { flex: 0 0 calc(54% - 0.5rem); }
                }

                @media (max-width: 480px) {
                    .swimlane-item {
                        flex: 0 0 68vw;
                        min-width: 210px;
                        max-width: 245px;
                    }
                }

                .empty-state {
                    text-align: center;
                    padding: 4rem 2rem;
                    border: 2px dashed var(--border);
                    border-radius: var(--radius-2xl);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                }

                .empty-state-icon {
                    width: 72px; height: 72px;
                    border-radius: 50%;
                    background: var(--surface);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: var(--text-secondary);
                    margin-bottom: 1.25rem;
                }

                .empty-state h3 {
                    font-family: var(--font-display);
                    font-size: 1.25rem;
                    font-weight: 800;
                    margin-bottom: 0.5rem;
                }

                .empty-state p {
                    color: var(--text-secondary);
                    margin-bottom: 1.5rem;
                    max-width: 360px;
                    font-size: 0.9375rem;
                }

                .guest-cta {
                    position: fixed;
                    bottom: 1.5rem;
                    left: 50%;
                    transform: translateX(-50%);
                    z-index: 100;
                    width: calc(100% - 2rem);
                    max-width: 480px;
                }

                .guest-cta-inner {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    background: var(--text);
                    color: white;
                    padding: 1rem 1.5rem;
                    border-radius: var(--radius-full);
                    text-decoration: none;
                    box-shadow: var(--shadow-xl);
                    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
                }

                [data-theme="dark"] .guest-cta-inner {
                    background: var(--surface-elevated);
                    border: 1px solid var(--border);
                }

                .guest-cta-inner:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 20px 48px rgba(15, 23, 42, 0.25);
                }

                .guest-cta-title {
                    margin: 0;
                    font-weight: 700;
                    font-size: 0.9375rem;
                }

                .guest-cta-sub {
                    margin: 0;
                    font-size: 0.8125rem;
                    opacity: 0.65;
                }

                .guest-cta-arrow {
                    width: 40px; height: 40px;
                    border-radius: 50%;
                    background: var(--gradient-primary);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                }

                @media (max-width: 768px) {
                    .guest-cta {
                        bottom: calc(4.75rem + env(safe-area-inset-bottom, 0px));
                        width: calc(100% - 1.5rem);
                    }
                    .guest-cta-inner {
                        padding: 0.75rem 1.125rem;
                    }
                    .guest-cta-title {
                        font-size: 0.875rem;
                    }
                    .guest-cta-sub {
                        font-size: 0.75rem;
                    }
                    .guest-cta-arrow {
                        width: 32px;
                        height: 32px;
                    }
                }

                @media (max-width: 640px) {
                    .download-banner {
                        flex-direction: column;
                        text-align: center;
                        padding-top: 2rem;
                    }
                    .download-banner-btn { margin-left: 0; }
                    .download-banner-text { text-align: center; }
                }
            `}</style>
        </div>
    );
};

export default Home;
