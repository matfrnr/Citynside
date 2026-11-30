import { Star, SlidersHorizontal } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import type { AppView } from "../../types";
import { ProfileAvatar } from "../profile/ProfileAvatar";
import { useProfileAvatar } from "../profile/useProfileAvatar";

interface SidebarProps {
  currentView: AppView;
  displayName: string;
  userId: string;
  isCollapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
  onNavigate: (view: AppView) => void;
  favoritesCount: number;
  importantNotificationsCount: number;
  showNotificationCount: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  displayName,
  userId,
  isCollapsed,
  onCollapsedChange,
  onNavigate,
  favoritesCount,
  importantNotificationsCount,
  showNotificationCount,
}) => {
  const { avatarId } = useProfileAvatar(userId);
  const [isHovered, setIsHovered] = useState(false);
  const [isMobileLayout, setIsMobileLayout] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches,
  );
  const [tooltipPos, setTooltipPos] = useState<{ top: number; left?: number; right?: number } | null>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 768px)");
    const syncLayout = () => setIsMobileLayout(media.matches);
    syncLayout();
    media.addEventListener("change", syncLayout);
    return () => media.removeEventListener("change", syncLayout);
  }, []);

  const isMac =
    typeof navigator !== "undefined" &&
    /(Mac|iPhone|iPod|iPad)/i.test(navigator.platform || navigator.userAgent);
  const shortcutLabel = isMac ? "⌘B" : "Ctrl+B";

  const updateTooltipPos = () => {
    if (toggleBtnRef.current) {
      const rect = toggleBtnRef.current.getBoundingClientRect();
      if (isCollapsed) {
        setTooltipPos({
          top: rect.top + rect.height / 2,
          left: rect.right + 12,
        });
      } else {
        setTooltipPos({
          top: rect.bottom + 10,
          right: window.innerWidth - rect.right,
        });
      }
    }
  };

  const toggleCollapsed = React.useCallback(() => {
    setIsHovered(false);
    onCollapsedChange(!isCollapsed);
  }, [isCollapsed, onCollapsedChange]);

  // Fermer l'infobulle au scroll ou resize
  useEffect(() => {
    const handleDismiss = () => setIsHovered(false);
    window.addEventListener("scroll", handleDismiss, true);
    window.addEventListener("resize", handleDismiss);
    return () => {
      window.removeEventListener("scroll", handleDismiss, true);
      window.removeEventListener("resize", handleDismiss);
    };
  }, []);

  // Raccourci clavier Ctrl+B / Cmd+B pour replier / déplier le menu
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        toggleCollapsed();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleCollapsed]);

  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase() || "AG";

  const navItems: Array<{ id: AppView; label: string; icon?: LucideIcon; iconAsset?: string; badge?: number }> = [
    { id: "home", label: "Home", iconAsset: "/brand/icons/home.svg" },
    { id: "new-analysis", label: "Carte", iconAsset: "/brand/icons/map.svg" },
    { id: "client-dossiers", label: "Dossiers clients", iconAsset: "/brand/icons/dossier.svg" },
    {
      id: "enregistrements",
      label: "Historique",
      iconAsset: "/brand/icons/historique.svg",
    },
    { id: "favoris", label: "Favoris", icon: Star, iconAsset: "/brand/icons/pin.svg", badge: favoritesCount },
    { id: "comparison", label: "Comparer", iconAsset: "/brand/icons/comparer.svg" },
    { id: "personalisation", label: "Personnalisation", icon: SlidersHorizontal },
  ];

  return (
    <aside className={`cyt-sidebar ${isCollapsed ? "is-collapsed" : ""}`}>
      {/* En-tête : Logo + Marque + Bouton replier */}
      <div className="sidebar-header-row">
        <button
          type="button"
          className="sidebar-brand-block"
          onClick={() => onNavigate("home")}
          aria-label="Citynside, accueil"
          title={isCollapsed ? "Citynside — Accueil" : undefined}
        >
          <div className="brand-logo-container">
            <img
              src="/logo.svg"
              alt="Citynside"
              className="brand-logo-img brand-symbol"
            />
            <img
              src="/brand/logos/horizontal.svg"
              alt="Citynside"
              className="brand-logo-img brand-lockup"
            />
          </div>
        </button>

        {isCollapsed && <div className="collapsed-header-divider" aria-hidden="true" />}

        <button
          ref={toggleBtnRef}
          type="button"
          className="sidebar-collapse-toggle"
          onClick={toggleCollapsed}
          onMouseEnter={() => {
            updateTooltipPos();
            setIsHovered(true);
          }}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={() => {
            updateTooltipPos();
            setIsHovered(true);
          }}
          onBlur={() => setIsHovered(false)}
          aria-label={isCollapsed ? "Agrandir le menu" : "Réduire le menu"}
        >
          <span className={`toggle-icon-wrap ${isCollapsed ? "is-collapsed" : ""}`}>
            <img
              className={`sidebar-toggle-image ${isCollapsed ? "" : "is-reversed"}`}
              src={isCollapsed ? "/brand/icons/menu-burger.svg" : "/brand/icons/fleche.svg"}
              alt=""
            />
          </span>
        </button>

        {/* Infobulle flottante stylée */}
        {isHovered && tooltipPos && (
          <div
            className={`sidebar-floating-tooltip ${isCollapsed ? "tooltip-right" : "tooltip-bottom"}`}
            style={{
              top: `${tooltipPos.top}px`,
              ...(tooltipPos.left !== undefined ? { left: `${tooltipPos.left}px` } : {}),
              ...(tooltipPos.right !== undefined ? { right: `${tooltipPos.right}px` } : {}),
            }}
            role="tooltip"
          >
            <span className="tooltip-text">
              {isCollapsed ? "Agrandir le menu" : "Réduire le menu"}
            </span>
            <kbd className="tooltip-shortcut">{shortcutLabel}</kbd>
          </div>
        )}
      </div>

      {/* Liens de navigation */}
      <nav className="sidebar-nav" aria-label="Menu principal">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          const isActive =
            (currentView === "home" && item.id === "home") ||
            (currentView === "new-analysis" && item.id === "new-analysis") ||
            (currentView === "impressions" && item.id === "new-analysis") ||
            (currentView === "report" && item.id === "home") ||
            currentView === item.id;

          const itemTitle = isCollapsed
            ? `${item.label}${item.badge && item.badge > 0 ? ` (${item.badge})` : ""}`
            : undefined;

          return (
            <button
              key={item.id}
              className={`sidebar-nav-btn ${isActive ? "active" : ""}`}
              onClick={() => onNavigate(item.id)}
              title={itemTitle}
              aria-label={isCollapsed && !isMobileLayout ? itemTitle : undefined}
              aria-current={isActive ? "page" : undefined}
            >
              <div className="nav-icon-wrapper">
                {item.iconAsset ? (
                  <img className="nav-icon-image" src={item.iconAsset} alt="" />
                ) : IconComponent ? (
                  <IconComponent
                    className="nav-icon"
                    size={20}
                    strokeWidth={isActive ? 2.3 : 1.8}
                  />
                ) : null}
                {Boolean(isCollapsed && typeof item.badge === "number" && item.badge > 0) && (
                  <span className="badge-dot-compact">
                    {item.badge! > 99 ? "99+" : item.badge}
                  </span>
                )}
              </div>

              {(!isCollapsed || isMobileLayout) && <span className="nav-label">{item.label}</span>}

              {Boolean(!isCollapsed && item.badge && item.badge > 0) && (
                <span className="nav-badge">{item.badge}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Profil en pied de menu */}
      <div className="sidebar-footer">
        <button
          className={`agent-profile ${currentView === "profile" ? "active" : ""}`}
          onClick={() => onNavigate("profile")}
          aria-current={currentView === "profile" ? "page" : undefined}
          title={isCollapsed ? `Votre Profil (${displayName})` : undefined}
        >
          <div className="avatar-img-wrap">
            <span className="agent-avatar" aria-hidden="true">
              {avatarId ? <ProfileAvatar avatarId={avatarId} /> : initials}
            </span>
          </div>

          {!isCollapsed && (
            <div className="agent-info-text">
              <span className="agent-label">Votre Profil</span>
              <span className="agent-subname" title={displayName}>
                {displayName}
              </span>
            </div>
          )}
        </button>
        <button
          type="button"
          className={`sidebar-notifications ${currentView === "notifications" ? "active" : ""}`}
          onClick={() => onNavigate("notifications")}
          aria-label={`Notifications${showNotificationCount && importantNotificationsCount > 0 ? ` (${importantNotificationsCount} importantes)` : ""}`}
          aria-current={currentView === "notifications" ? "page" : undefined}
          title="Notifications"
        >
          <img className="nav-icon-image" src="/brand/icons/notif.svg" alt="" />
          {showNotificationCount && importantNotificationsCount > 0 && currentView !== "notifications" && (
            <span className="notifications-badge">
              {importantNotificationsCount > 99 ? "99+" : importantNotificationsCount}
            </span>
          )}
        </button>
      </div>

      <style>{`
        /* ===================================================
           SIDEBAR — Charte Citynside V2 (Menu Repliant)
           =================================================== */
        .cyt-sidebar {
          width: 252px;
          min-width: 252px;
          height: 100vh;
          background: #ffffff;
          border-right: 1px solid #dce8e0;
          display: flex;
          flex-direction: column;
          padding: 22px 14px 20px;
          z-index: 50;
          box-shadow: 2px 0 16px rgba(21, 58, 61, 0.03);
          transition: width 0.22s cubic-bezier(0.4, 0, 0.2, 1),
                      min-width 0.22s cubic-bezier(0.4, 0, 0.2, 1),
                      padding 0.22s ease;
          overflow: hidden;
        }

        /* État replié : menu compact rail */
        .cyt-sidebar.is-collapsed {
          width: 74px;
          min-width: 74px;
          padding: 20px 10px;
        }

        /* En-tête : logo + toggle */
        .sidebar-header-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 28px;
          min-height: 44px;
        }

        .cyt-sidebar.is-collapsed .sidebar-header-row {
          flex-direction: column;
          align-items: center;
          gap: 12px;
          margin-bottom: 24px;
        }

        .sidebar-brand-block {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          user-select: none;
          padding: 6px 8px;
          border-radius: var(--radius-sm);
          transition: background 0.15s ease;
          min-width: 0;
        }

        .sidebar-brand-block:hover {
          background: var(--color-green-subtle);
        }

        .cyt-sidebar.is-collapsed .sidebar-brand-block {
          padding: 4px;
        }

        .brand-logo-container {
          width: 140px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: width 0.2s ease, height 0.2s ease, transform 0.2s ease;
        }

        .sidebar-brand-block:hover .brand-logo-container {
          transform: scale(1.02);
        }

        .brand-logo-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
        }

        .brand-symbol { display: none; }
        .brand-lockup { display: block; }

        .cyt-sidebar.is-collapsed .brand-logo-container {
          width: 36px;
          height: 36px;
        }

        .cyt-sidebar.is-collapsed .brand-symbol {
          display: block;
        }

        .cyt-sidebar.is-collapsed .brand-lockup {
          display: none;
        }

        /* Bouton toggle replier / déplier */
        .sidebar-collapse-toggle {
          width: 34px;
          height: 34px;
          border-radius: 9px;
          border: 1px solid rgba(21, 58, 61, 0.12);
          background: #ffffff;
          color: var(--color-primary);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          position: relative;
          box-shadow: 0 1px 2px rgba(21, 58, 61, 0.04), 0 0 0 1px rgba(21, 58, 61, 0.02);
          transition: background 0.18s cubic-bezier(0.2, 0.8, 0.2, 1),
                      border-color 0.18s cubic-bezier(0.2, 0.8, 0.2, 1),
                      color 0.18s cubic-bezier(0.2, 0.8, 0.2, 1),
                      box-shadow 0.18s cubic-bezier(0.2, 0.8, 0.2, 1),
                      transform 0.15s cubic-bezier(0.2, 0.8, 0.2, 1);
          flex-shrink: 0;
          outline: none;
        }

        .sidebar-collapse-toggle:hover {
          background: linear-gradient(135deg, #f4faf3 0%, #ebf5ea 100%);
          border-color: var(--color-green);
          color: var(--color-primary-dark);
          box-shadow: 0 3px 10px rgba(167, 195, 153, 0.35), 0 1px 2px rgba(21, 58, 61, 0.05);
          transform: translateY(-1px);
        }

        .sidebar-collapse-toggle:focus-visible {
          border-color: var(--color-green);
          box-shadow: 0 0 0 2px #ffffff, 0 0 0 4px var(--color-green);
        }

        .sidebar-collapse-toggle:active {
          transform: translateY(0) scale(0.93);
          box-shadow: inset 0 1px 2px rgba(21, 58, 61, 0.12);
          background: #e2eee1;
        }

        /* En mode replié */
        .cyt-sidebar.is-collapsed .sidebar-collapse-toggle {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: #ffffff;
          border: 1px solid rgba(21, 58, 61, 0.13);
          box-shadow: 0 1px 3px rgba(21, 58, 61, 0.05);
        }

        .cyt-sidebar.is-collapsed .sidebar-collapse-toggle:hover {
          background: linear-gradient(135deg, #f0f8ef 0%, #e4f2e2 100%);
          border-color: var(--color-green);
          box-shadow: 0 4px 14px rgba(167, 195, 153, 0.42), 0 1px 3px rgba(21, 58, 61, 0.06);
        }

        /* Séparateur subtil entre logo et toggle en mode replié */
        .collapsed-header-divider {
          width: 24px;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(21, 58, 61, 0.12), transparent);
          margin: 1px 0;
        }

        /* Micro-animation de l'icône : direction intuitive */
        .toggle-icon-wrap {
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .sidebar-toggle-image { display: block; width: 18px; height: 18px; object-fit: contain; }
        .sidebar-toggle-image.is-reversed { transform: rotate(180deg); }

        .sidebar-collapse-toggle:hover .toggle-icon-wrap {
          transform: translateX(-1.5px);
        }

        .sidebar-collapse-toggle:hover .toggle-icon-wrap.is-collapsed {
          transform: translateX(1.5px);
        }

        /* Infobulle flottante stylée */
        .sidebar-floating-tooltip {
          position: fixed;
          z-index: 99999;
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 6px 10px;
          background: #153a3d;
          border: 1px solid rgba(167, 195, 153, 0.35);
          border-radius: 7px;
          box-shadow: 0 6px 20px rgba(14, 35, 37, 0.28), 0 1px 4px rgba(0, 0, 0, 0.12);
          color: #ffffff;
          font-family: var(--font-family-body);
          font-size: 0.78rem;
          font-weight: 500;
          white-space: nowrap;
          pointer-events: none;
          user-select: none;
          animation: tooltipFadeIn 0.15s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }

        .sidebar-floating-tooltip.tooltip-right {
          transform: translateY(-50%);
          animation-name: tooltipFadeInRight;
        }

        .sidebar-floating-tooltip.tooltip-bottom {
          transform-origin: top right;
        }

        @keyframes tooltipFadeIn {
          from {
            opacity: 0;
            transform: scale(0.96) translateY(-3px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        @keyframes tooltipFadeInRight {
          from {
            opacity: 0;
            transform: translateY(-50%) translateX(-4px);
          }
          to {
            opacity: 1;
            transform: translateY(-50%) translateX(0);
          }
        }

        .tooltip-text {
          letter-spacing: -0.01em;
          color: #f1f8f3;
        }

        .tooltip-shortcut {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.14);
          border: 1px solid rgba(255, 255, 255, 0.22);
          border-radius: 4px;
          padding: 1px 5px;
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-size: 0.69rem;
          font-weight: 600;
          color: var(--color-yellow);
          line-height: 1.2;
        }

        /* Navigation */
        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 6px;
          flex: 1;
        }

        .sidebar-nav-btn {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 11px 14px;
          border-radius: var(--radius-sm);
          font-family: var(--font-family-body);
          font-size: 0.92rem;
          font-weight: 500;
          color: var(--color-text-muted);
          transition: background-color 0.15s ease, color 0.15s ease;
          position: relative;
          border: 0;
          background: transparent;
          cursor: pointer;
          text-align: left;
          width: 100%;
        }

        .cyt-sidebar.is-collapsed .sidebar-nav-btn {
          justify-content: center;
          padding: 12px 0;
          gap: 0;
        }

        .sidebar-nav-btn:hover {
          background-color: var(--color-green-subtle);
          color: var(--color-primary);
        }

        .sidebar-nav-btn.active {
          background-color: var(--color-green-light);
          color: var(--color-primary);
          font-weight: 700;
          box-shadow: none;
        }

        .nav-icon-wrapper {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .nav-icon {
          flex-shrink: 0;
        }

        .nav-icon-image {
          display: block;
          width: 20px;
          height: 20px;
          object-fit: contain;
          flex-shrink: 0;
        }

        .nav-label {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        /* Badge étendu */
        .nav-badge {
          margin-left: auto;
          background: var(--color-green);
          color: var(--color-primary-dark);
          font-size: 0.70rem;
          padding: 2px 7px;
          border-radius: 99px;
          font-weight: 700;
          font-family: var(--font-family-body);
          flex-shrink: 0;
        }

        .sidebar-nav-btn.active .nav-badge {
          background: var(--color-yellow);
          color: var(--color-primary-dark);
        }

        /* Badge compact sur icône */
        .badge-dot-compact {
          position: absolute;
          top: -6px;
          right: -8px;
          background: var(--color-green);
          color: var(--color-primary-dark);
          font-size: 0.62rem;
          font-weight: 700;
          min-width: 16px;
          height: 16px;
          padding: 0 3px;
          border-radius: 99px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
        }

        .sidebar-nav-btn.active .badge-dot-compact {
          background: var(--color-yellow);
          color: var(--color-primary-dark);
        }

        /* Pied de menu (Profil) */
        .sidebar-footer {
          margin-top: auto;
          padding-top: 14px;
          border-top: 1px solid var(--color-border-subtle);
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .agent-profile {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          padding: 8px 10px;
          width: 100%;
          border: 0;
          background: transparent;
          text-align: left;
          border-radius: var(--radius-sm);
          transition: background 0.15s ease;
          min-width: 0;
        }

        .cyt-sidebar.is-collapsed .agent-profile {
          justify-content: center;
          flex: 0 0 40px;
          width: 40px;
          padding: 2px 0;
        }

        .cyt-sidebar.is-collapsed .sidebar-footer {
          flex-direction: column;
          gap: 4px;
        }

        .sidebar-notifications {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex: 0 0 40px;
          width: 40px;
          height: 40px;
          padding: 0;
          border: 0;
          border-radius: var(--radius-sm);
          background: transparent;
          color: var(--color-text-muted);
          cursor: pointer;
          transition: background 0.15s ease, color 0.15s ease;
        }

        .sidebar-notifications:hover { background: var(--color-green-subtle); color: var(--color-primary); }
        .sidebar-notifications.active { background: var(--color-green-light); color: var(--color-primary); }

        .notifications-badge {
          position: absolute;
          top: 0;
          right: 0;
          min-width: 16px;
          height: 16px;
          padding: 0 3px;
          border-radius: 99px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--color-green);
          color: var(--color-primary-dark);
          font-size: .58rem;
          font-weight: 700;
          line-height: 1;
          box-sizing: border-box;
        }

        .agent-profile:hover {
          background: var(--color-green-subtle);
        }

        .agent-profile.active {
          background: var(--color-green-light);
        }

        .avatar-img-wrap {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          overflow: hidden;
          border: 2px solid var(--color-green);
          flex-shrink: 0;
        }

        .agent-avatar {
          width: 100%;
          height: 100%;
          display: grid;
          place-items: center;
          background: var(--color-green-light);
          color: var(--color-primary);
          font-family: var(--font-family-body);
          font-size: 0.72rem;
          font-weight: 700;
        }

        .agent-avatar svg { display: block; width: 100%; height: 100%; }

        .agent-info-text {
          display: flex;
          flex-direction: column;
          min-width: 0;
          overflow: hidden;
        }

        .agent-label {
          font-family: var(--font-family-body);
          font-size: 0.82rem;
          font-weight: 700;
          color: var(--color-primary);
          line-height: 1.2;
        }

        .agent-subname {
          font-family: var(--font-family-body);
          font-size: 0.72rem;
          color: var(--color-text-muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-top: 2px;
        }

        @media (min-width: 769px) and (max-width: 1024px) {
          .cyt-sidebar, .cyt-sidebar.is-collapsed { width: 74px; min-width: 74px; padding: 18px 8px; }
          .sidebar-header-row, .cyt-sidebar.is-collapsed .sidebar-header-row { justify-content: center; margin-bottom: 20px; }
          .brand-logo-container { width: 38px; height: 38px; }
          .brand-symbol { display: block !important; }
          .brand-lockup { display: none !important; }
          .nav-label, .agent-info-text, .sidebar-collapse-toggle { display: none !important; }
          .sidebar-nav-btn, .cyt-sidebar.is-collapsed .sidebar-nav-btn { justify-content: center; padding: 12px 0; }
          .sidebar-nav-btn { position: relative; }
          .nav-icon-wrapper { margin-top: 0; }
          .sidebar-nav-btn .nav-badge { position: absolute; top: 3px; right: 5px; margin: 0; min-width: 16px; height: 16px; padding: 0 3px; display: flex; align-items: center; justify-content: center; font-size: .58rem; }
          .sidebar-nav-btn .badge-dot-compact { top: -2px; right: -6px; }
          .sidebar-footer { flex-direction: column; justify-content: center; padding-top: 10px; gap: 4px; }
          .agent-profile, .cyt-sidebar.is-collapsed .agent-profile { flex: 0 0 38px; width: 38px; justify-content: center; padding: 2px 0; }
          .sidebar-notifications { flex-basis: 38px; width: 38px; height: 38px; }
        }

        @media (max-width: 768px) {
          .cyt-sidebar, .cyt-sidebar.is-collapsed {
            position: fixed; inset: auto 0 0; z-index: 100; width: 100%; min-width: 0;
            height: calc(72px + env(safe-area-inset-bottom)); padding: 5px 6px calc(5px + env(safe-area-inset-bottom));
            box-sizing: border-box; flex-direction: row; align-items: stretch; gap: 4px;
            overflow: hidden; border: 0; border-top: 1px solid #dce8e0; box-shadow: 0 -5px 20px rgba(21,58,61,.09);
          }
          .sidebar-header-row { display: none; }
          .sidebar-nav {
            min-width: 0; flex: 1; flex-direction: row; align-items: stretch; gap: 2px;
            overflow-x: auto; overflow-y: hidden; scrollbar-width: none; overscroll-behavior-x: contain;
          }
          .sidebar-nav::-webkit-scrollbar { display: none; }
          .sidebar-nav-btn, .cyt-sidebar.is-collapsed .sidebar-nav-btn {
            position: relative; flex: 0 0 60px; width: 60px; min-width: 60px; height: 100%; min-height: 0;
            display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 3px;
            padding: 5px 2px; border-radius: 10px; box-shadow: none;
          }
          .nav-label { display: block !important; max-width: 58px; font-size: .58rem; line-height: 1.1; text-align: center; }
          .nav-icon-wrapper { margin: 0; }
          .nav-badge, .badge-dot-compact { position: absolute; top: 1px; right: 5px; margin: 0; min-width: 15px; height: 15px; padding: 0 3px; display: flex; align-items: center; justify-content: center; line-height: 1; text-align: center; font-size: .55rem; box-sizing: border-box; }
          .sidebar-footer { flex: 0 0 90px; width: 90px; margin: 0; padding: 0; border: 0; display: flex; align-items: center; justify-content: center; gap: 2px; }
          .agent-profile, .cyt-sidebar.is-collapsed .agent-profile { flex: 0 0 42px; width: 42px; justify-content: center; padding: 5px 0; }
          .sidebar-notifications { flex: 0 0 42px; width: 42px; height: 42px; }
          .agent-info-text { display: none !important; }
          .avatar-img-wrap { width: 32px; height: 32px; }
        }
      `}</style>
    </aside>
  );
};
