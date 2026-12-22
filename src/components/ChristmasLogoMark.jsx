import { useId } from 'react';
import { CHRISTMAS_THEME_ENABLED } from '../config/seasonal';

/**
 * MarketU "M" logo mark dressed up for Christmas with a tilted Santa hat
 * on the top-left corner and a small festive holly-accented Christmas heart
 * on the bottom-right corner.
 */
export const ChristmasLogoMark = ({
    size = 32,
    className = '',
    variant = 'default', // 'default' | 'dark'
}) => {
    const uid = useId().replace(/:/g, '');
    const hatGradId = `santa-hat-grad-${uid}`;
    const heartGradId = `xmas-heart-grad-${uid}`;

    const radius = Math.round(size * 0.25);
    const fontSize = `${(size * 0.5).toFixed(1)}px`;
    const hatWidth = Math.round(size * 0.86);
    const hatHeight = Math.round(size * 0.72);
    const hatTop = -Math.round(size * 0.28);
    const hatLeft = -Math.round(size * 0.26);

    const heartSize = Math.round(size * 0.54);
    const heartBottom = -Math.round(size * 0.16);
    const heartRight = -Math.round(size * 0.18);

    const heartRingColor = variant === 'dark' ? '#0F172A' : 'var(--surface-elevated, #FFFFFF)';

    return (
        <span
            className={`xmas-logo-wrap ${className}`}
            style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: `${size}px`,
                height: `${size}px`,
                flexShrink: 0,
            }}
            title={CHRISTMAS_THEME_ENABLED ? 'Merry Christmas from MarketU!' : 'MarketU'}
        >
            {/* Base MarketU "M" mark */}
            <span
                className="xmas-logo-box"
                style={{
                    width: '100%',
                    height: '100%',
                    background: 'var(--gradient-primary)',
                    borderRadius: `${radius}px`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    fontSize,
                    color: '#FFFFFF',
                    lineHeight: 1,
                    userSelect: 'none',
                    boxShadow: CHRISTMAS_THEME_ENABLED
                        ? '0 2px 10px rgba(37, 99, 235, 0.28)'
                        : undefined,
                }}
            >
                M
            </span>

            {CHRISTMAS_THEME_ENABLED && (
                <>
                    {/* Tilted Santa Hat perched on the top-left corner */}
                    <svg
                        className="xmas-santa-hat"
                        viewBox="0 0 36 30"
                        fill="none"
                        aria-hidden="true"
                        style={{
                            position: 'absolute',
                            top: `${hatTop}px`,
                            left: `${hatLeft}px`,
                            width: `${hatWidth}px`,
                            height: `${hatHeight}px`,
                            transform: 'rotate(-16deg)',
                            pointerEvents: 'none',
                            filter: 'drop-shadow(0 2px 3px rgba(15, 23, 42, 0.24))',
                            zIndex: 2,
                        }}
                    >
                        <defs>
                            <linearGradient id={hatGradId} x1="8" y1="6" x2="28" y2="22" gradientUnits="userSpaceOnUse">
                                <stop offset="0%" stopColor="#F87171" />
                                <stop offset="42%" stopColor="#DC2626" />
                                <stop offset="100%" stopColor="#991B1B" />
                            </linearGradient>
                        </defs>
                        {/* Red floppy cone */}
                        <path
                            d="M28.5 21.5 C26.8 12.2, 20.8 5.2, 13.5 5.8 C9.8 6.1, 6.8 8.6, 5.8 11.6 C8.4 10.6, 11.4 11.3, 12.8 13.6 C10.4 15.6, 8.8 18.4, 8.2 21.5 Z"
                            fill={`url(#${hatGradId})`}
                        />
                        {/* Soft highlight along the crown */}
                        <path
                            d="M24.2 18.5 C23 12.5, 19.2 8.2, 14.5 7.8"
                            stroke="rgba(255, 255, 255, 0.35)"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                        />
                        {/* Fluffy white brim */}
                        <rect
                            x="6"
                            y="19.2"
                            width="24.5"
                            height="6.2"
                            rx="3.1"
                            fill="#FFFFFF"
                            stroke="rgba(15, 23, 42, 0.1)"
                            strokeWidth="0.8"
                        />
                        {/* Subtle brim shadow */}
                        <path
                            d="M9 23.6 H27.5"
                            stroke="#E2E8F0"
                            strokeWidth="1.2"
                            strokeLinecap="round"
                        />
                        {/* White pom-pom */}
                        <circle
                            cx="5.4"
                            cy="12.2"
                            r="3.5"
                            fill="#FFFFFF"
                            stroke="rgba(15, 23, 42, 0.1)"
                            strokeWidth="0.8"
                        />
                    </svg>

                    {/* Small Festive Christmas Heart with tiny holly leaf on the bottom-right */}
                    <svg
                        className="xmas-festive-heart"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                        style={{
                            position: 'absolute',
                            bottom: `${heartBottom}px`,
                            right: `${heartRight}px`,
                            width: `${heartSize}px`,
                            height: `${heartSize}px`,
                            pointerEvents: 'none',
                            filter: 'drop-shadow(0 1.5px 2.5px rgba(15, 23, 42, 0.28))',
                            zIndex: 3,
                        }}
                    >
                        <defs>
                            <linearGradient id={heartGradId} x1="5" y1="5" x2="19" y2="21" gradientUnits="userSpaceOnUse">
                                <stop offset="0%" stopColor="#FB7185" />
                                <stop offset="45%" stopColor="#EF4444" />
                                <stop offset="100%" stopColor="#B91C1C" />
                            </linearGradient>
                        </defs>
                        {/* Tiny emerald holly leaf accent peeking behind top-right */}
                        <path
                            d="M16.2 5.4 C18.5 2.4, 21.8 2.6, 22.2 5.2 C20.4 6.6, 18.2 6.8, 16.2 5.4 Z"
                            fill="#16A34A"
                            stroke={heartRingColor}
                            strokeWidth="1.2"
                            strokeLinejoin="round"
                        />
                        {/* Glossy Christmas red heart with clean border ring */}
                        <path
                            d="M12 20.6 C12 20.6, 3.6 15.2, 3.6 9.6 C3.6 6.8, 5.8 4.6, 8.5 4.6 C10.2 4.6, 11.4 5.5, 12 6.7 C12.6 5.5, 13.8 4.6, 15.5 4.6 C18.2 4.6, 20.4 6.8, 20.4 9.6 C20.4 15.2, 12 20.6, 12 20.6 Z"
                            fill={`url(#${heartGradId})`}
                            stroke={heartRingColor}
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                        />
                        {/* Crisp highlight glint */}
                        <path
                            d="M7.1 8.8 C7.3 7.6, 8.1 6.9, 9.2 6.8"
                            stroke="rgba(255, 255, 255, 0.72)"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                        />
                    </svg>
                </>
            )}

            <style>{`
                .xmas-logo-wrap {
                    transition: transform 0.2s ease;
                }
                a:hover .xmas-logo-wrap .xmas-santa-hat,
                .xmas-logo-wrap:hover .xmas-santa-hat {
                    transform: rotate(-10deg) translateY(-1px) !important;
                    transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
                }
                a:hover .xmas-logo-wrap .xmas-festive-heart,
                .xmas-logo-wrap:hover .xmas-festive-heart {
                    transform: scale(1.14);
                    transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
                }
                .xmas-santa-hat,
                .xmas-festive-heart {
                    transition: transform 0.25s ease;
                }
            `}</style>
        </span>
    );
};

/**
 * Simple, tasteful "Merry Christmas" holiday pill for Home & Footer.
 */
export const MerryChristmasBadge = ({ variant = 'default', className = '' }) => {
    if (!CHRISTMAS_THEME_ENABLED) return null;

    const isDark = variant === 'dark';

    return (
        <span
            className={`xmas-greeting-pill ${isDark ? 'xmas-greeting-pill--dark' : ''} ${className}`}
            aria-label="Merry Christmas"
        >
            <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden="true">
                <path
                    d="M8 14 C8 14, 2 10.2, 2 6.3 C2 4.4, 3.5 3, 5.4 3 C6.6 3, 7.5 3.6, 8 4.5 C8.5 3.6, 9.4 3, 10.6 3 C12.5 3, 14 4.4, 14 6.3 C14 10.2, 8 14, 8 14 Z"
                    fill="#EF4444"
                />
                <path
                    d="M11 3.4 C12.5 1.5, 14.6 1.7, 14.8 3.3 C13.7 4.2, 12.2 4.3, 11 3.4 Z"
                    fill="#16A34A"
                />
            </svg>
            <span>Merry Christmas</span>

            <style>{`
                .xmas-greeting-pill {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.32rem;
                    padding: 0.2rem 0.6rem;
                    border-radius: var(--radius-full);
                    font-size: 0.7rem;
                    font-weight: 800;
                    letter-spacing: 0.02em;
                    background: linear-gradient(135deg, rgba(239, 68, 68, 0.11) 0%, rgba(22, 163, 74, 0.1) 100%);
                    border: 1px solid rgba(239, 68, 68, 0.24);
                    color: #DC2626;
                    white-space: nowrap;
                    line-height: 1.2;
                }
                [data-theme="dark"] .xmas-greeting-pill {
                    background: linear-gradient(135deg, rgba(239, 68, 68, 0.18) 0%, rgba(34, 197, 94, 0.14) 100%);
                    border-color: rgba(248, 113, 113, 0.32);
                    color: #FCA5A5;
                }
                .xmas-greeting-pill--dark {
                    background: linear-gradient(135deg, rgba(239, 68, 68, 0.18) 0%, rgba(34, 197, 94, 0.14) 100%);
                    border: 1px solid rgba(248, 113, 113, 0.28);
                    color: #FCA5A5;
                }
            `}</style>
        </span>
    );
};

export default ChristmasLogoMark;
