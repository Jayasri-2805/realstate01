import {
  ChevronLeft,
  ChevronRight,
  Search,
  Plus,
  Menu,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from 'react';

export default function Topbar({ onMenuClick, selectedNavGroup, isMobile }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [showDefaultAdd, setShowDefaultAdd] = useState(false);
  const [showSearchInput, setShowSearchInput] = useState(false);
  const [showMasterDropdown, setShowMasterDropdown] = useState(false);
  const [showOtherSet, setShowOtherSet] = useState(false);
  const [headerSearchValue, setHeaderSearchValue] = useState('');

  const segments = location.pathname.split('/').filter(Boolean);
  const page =
    segments.length > 0
      ? segments[segments.length - 1].replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
      : 'Dashboard';

  const groupItems = selectedNavGroup?.items || [];
  // dedupe group items by path to avoid duplicate labels in header
  const uniqueGroupItems = groupItems.filter((v, i, a) => a.findIndex(x => x.path === v.path) === i);
  const visibleGroupItems = groupItems.slice(0, 11);
  const hiddenGroupItems = groupItems.slice(11);
  const hasHiddenItems = hiddenGroupItems.length > 0;
  const isSettingsPage = location.pathname.startsWith('/settings');

  const masterLabelMap = {
    '/masters/site-types': 'Site Type',
    '/masters/sites': 'Sites',
    '/masters/item-categories': 'Category',
    '/masters/item-uoms': 'UOM',
    '/masters/items': 'Item Master',
    '/masters/works': 'Work',
    '/masters/labour-types': 'Labour',
    '/masters/vehicle-types': 'Vehicle',
    '/masters/trucks': 'Trucks',
    '/masters/filling-stations': 'Filling',
    '/masters/expenses': 'Expenses',
    '/masters/purchase-status': 'Purchase',
    '/masters/tax-masters': 'Tax',
    '/masters/other-charges-master': 'Charges',
    '/masters/product-types': 'Product',
    '/masters/priority-masters': 'Priority',
    '/masters/payment-types': 'Payment',
  };

  const getHeaderLabel = (item) => masterLabelMap[item.path] || item.label;

  const routeCrumbs = segments.map((segment, index) => {
    let label = segment.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    if (segment === 'masters' || segment === 'people') {
      label = selectedNavGroup?.title || 'Master';
    }
    if (segment === 'admin') label = 'Administration';
    if (segment === 'purchase') label = 'Purchase';
    if (segment === 'settings') label = 'Settings';
    return {
      path: '/' + segments.slice(0, index + 1).join('/'),
      label,
      isLast: index === segments.length - 1,
    };
  });
  // remove consecutive duplicate crumbs and duplicates by path
  const crumbs = routeCrumbs.reduce((acc, cur) => {
    if (!acc.length) return [cur];
    const last = acc[acc.length - 1];
    if (last.path === cur.path || last.label === cur.label) return acc;
    if (acc.find((c) => c.path === cur.path)) return acc;
    return [...acc, cur];
  }, []);

  // decide which group items to show in header: main (first 11) or other (remaining)
  const headerDisplayItems = showOtherSet ? hiddenGroupItems : visibleGroupItems;

  // sync showOtherSet with current path: if pathname matches a hidden item, show other set
  useEffect(() => {
    if (!groupItems || groupItems.length === 0) return;
    const isInHidden = hiddenGroupItems.some((it) => it.path === location.pathname);
    const isInVisible = visibleGroupItems.some((it) => it.path === location.pathname);
    if (isInHidden) setShowOtherSet(true);
    else if (isInVisible) setShowOtherSet(false);
  }, [location.pathname, groupItems]);
  useEffect(() => {
    const target = document.getElementById('header-actions-target');
    if (!target) {
      setShowDefaultAdd(true);
      return;
    }
    const update = () => setShowDefaultAdd(target.childElementCount === 0);
    update();
    const obs = new MutationObserver(update);
    obs.observe(target, { childList: true, subtree: false });
    return () => obs.disconnect();
  }, [location.pathname]);

  useEffect(() => {
    setShowMasterDropdown(false);
  }, [location.pathname, isMobile, selectedNavGroup]);

  useEffect(() => {
    setShowMasterDropdown(false);
  }, [location.pathname, isMobile, selectedNavGroup]);

  const handleSearchClick = () => {
    // Toggle inline header search. If already visible and has value, perform navigate.
    if (!showSearchInput) {
      setShowSearchInput(true);
      // focus will occur via effect when input mounts (poll for element)
      setTimeout(() => {
        const el = document.getElementById('header-inline-search');
        if (el) el.focus();
      }, 50);
      return;
    }

    if (headerSearchValue && headerSearchValue.trim()) {
      navigate(location.pathname + `?q=${encodeURIComponent(headerSearchValue.trim())}`);
      return;
    }

    // hide if empty
    setShowSearchInput(false);
  };

  // keep header input in sync with query param
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('q') || '';
    setHeaderSearchValue(q);
    if (q) setShowSearchInput(true);
  }, [location.search]);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-btn mobile-only mobile-menu-btn" onClick={onMenuClick} aria-label="Toggle sidebar">
          <Menu size={18} />
        </button>

        <button className="nav-btn" onClick={() => window.history.back()}>
          <ChevronLeft size={18} />
        </button>

        <button className="nav-btn" onClick={() => window.history.forward()}>
          <ChevronRight size={18} />
        </button>

        {!isMobile && (
          <div className="breadcrumb">
          <a
            href="/dashboard"
            className="breadcrumb-link"
            onClick={(e) => {
              e.preventDefault();
              navigate('/dashboard');
            }}
          >
            Home
          </a>

          {segments.length === 0 || location.pathname === '/dashboard' ? (
            <>
              <span>/</span>
              <strong>Dashboard</strong>
            </>
          ) : (
            <>
              {selectedNavGroup?.items?.length > 0 ? (
                // For any selected nav group, render either main (first 11) or other items inline
                <>
                  {headerDisplayItems.map((item) => (
                    <span key={item.path}>
                      <span>/</span>
                      {item.path === location.pathname ? (
                        <strong>{getHeaderLabel(item)}</strong>
                      ) : (
                        <a
                          href={item.path}
                          className="breadcrumb-link"
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(item.path);
                            // ensure header shows correct set after navigation
                            const inHidden = hiddenGroupItems.some((it) => it.path === item.path);
                            setShowOtherSet(inHidden);
                          }}
                        >
                          {getHeaderLabel(item)}
                        </a>
                      )}
                    </span>
                  ))}

                  {hasHiddenItems && (
                    <span key="other-toggle">
                      <span>/</span>
                      <a
                        href="#"
                        className="breadcrumb-link"
                        onClick={(e) => {
                          e.preventDefault();
                          setShowOtherSet((v) => !v);
                        }}
                      >
                        {showOtherSet ? 'Main' : 'Other'}
                      </a>
                    </span>
                  )}
                </>
              ) : (
                // Fallback: keep route-based crumbs
                <>
                  {crumbs.map((crumb) => (
                    <span key={crumb.path}>
                      <span>/</span>
                      {crumb.isLast ? (
                        <strong>{crumb.label}</strong>
                      ) : (
                        <a
                          href={crumb.path}
                          className="breadcrumb-link"
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(crumb.path);
                          }}
                        >
                          {crumb.label}
                        </a>
                      )}
                    </span>
                  ))}
                </>
              )}
            </>
          )}
          </div>
        )}
        {/* nav buttons removed to avoid duplicate vertical list; breadcrumb now contains the navigation items */}
      </div>

      <div className="topbar-right">
        {!isSettingsPage && (
          <>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {showSearchInput && (
                <div className="search-input" style={{ marginRight: 8 }}>
                  <Search size={14} />
                  <input
                    id="header-inline-search"
                    placeholder="Search..."
                    value={headerSearchValue}
                    onChange={(e) => setHeaderSearchValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        if (headerSearchValue && headerSearchValue.trim()) {
                          navigate(location.pathname + `?q=${encodeURIComponent(headerSearchValue.trim())}`);
                        }
                      } else if (e.key === 'Escape') {
                        setShowSearchInput(false);
                      }
                    }}
                  />
                </div>
              )}

              <button className="search-btn" onClick={handleSearchClick} aria-label="Search">
                <Search size={16} />
              </button>
            </div>
            <div id="header-actions-target" />

            {showDefaultAdd && (
              <button
                className="add-btn"
                onClick={() => navigate(location.pathname + '?add=1')}
                aria-label={`Add ${page}`}
                title={`Add ${page}`}
              >
                <Plus size={18} />
              </button>
            )}
          </>
        )}
      </div>
    </header>
  );
}