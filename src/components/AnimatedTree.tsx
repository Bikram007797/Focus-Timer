import { motion } from 'motion/react';
import { TreeType, TreeStage, TREE_DEFINITIONS } from '../types';

interface AnimatedTreeProps {
  type: TreeType;
  stage: TreeStage;
  animate?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  colorOverride?: string;
}

export default function AnimatedTree({ type, stage, animate = true, size = 'md', colorOverride }: AnimatedTreeProps) {
  const def = TREE_DEFINITIONS[type];
  const leafColor = colorOverride || def.colors.leaves;
  const trunkColor = def.colors.trunk;
  const specialColor = colorOverride || def.colors.special || '#ffffff';

  // Size mappings
  const sizeClasses = {
    sm: 'w-16 h-16',
    md: 'w-24 h-24',
    lg: 'w-44 h-44',
    xl: 'w-64 h-64',
  };

  // Base transition
  const transition = animate ? { type: 'spring', stiffness: 80, damping: 15 } : { duration: 0 };

  // Render tree structures based on stage
  const renderTreeSVG = () => {
    switch (stage) {
      case 'withered':
        return (
          <g>
            {/* Withered/Dead Tree */}
            {/* Crooked, leafless trunk */}
            <motion.path
              d="M 50 85 C 48 70, 42 62, 45 50 C 47 42, 40 35, 38 30 M 45 50 C 52 46, 56 42, 54 36 M 50 85 C 52 85, 52 82, 50 82"
              stroke="#5d4037"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={transition}
            />
            {/* Drooping branch twigs */}
            <motion.path
              d="M 38 30 C 35 28, 30 29, 28 32 M 54 36 C 58 35, 62 38, 64 42"
              stroke="#4e342e"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.8 }}
              transition={{ delay: 0.2, ...transition }}
            />
            {/* Soil mound */}
            <path d="M 30 85 C 40 82, 60 82, 70 85 Z" fill="#7d6c65" />
            {/* Sad dust particles */}
            <circle cx="35" cy="72" r="1.5" fill="#5d4037" opacity="0.6" />
            <circle cx="65" cy="76" r="1" fill="#5d4037" opacity="0.6" />
          </g>
        );

      case 'seed':
        return (
          <g>
            {/* Soil Mound */}
            <ellipse cx="50" cy="84" rx="22" ry="5" fill="#6d4c41" />
            <ellipse cx="50" cy="84" rx="14" ry="3" fill="#5d4037" />
            
            {/* Growing Sprout */}
            <motion.path
              d="M 50 84 C 50 78, 52 74, 51 68"
              stroke="#4caf50"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={transition}
            />
            {/* Small leaves */}
            <motion.path
              d="M 51 68 C 47 67, 43 69, 44 71 C 46 72, 49 70, 51 68 Z"
              fill="#81c784"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, ...transition }}
            />
            <motion.path
              d="M 51 68 C 55 67, 59 69, 58 71 C 56 72, 53 70, 51 68 Z"
              fill="#4caf50"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, ...transition }}
            />
          </g>
        );

      case 'small':
        return (
          <g>
            {/* Soil mound */}
            <ellipse cx="50" cy="84" rx="24" ry="5.5" fill="#6d4c41" />

            {/* Young trunk */}
            <motion.path
              d="M 50 84 C 50 75, 51 68, 50 60"
              stroke={trunkColor}
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={transition}
            />

            {/* Minimal Leaves base on type */}
            <motion.g
              initial={{ scale: 0, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ delay: 0.15, ...transition }}
            >
              {type === 'pine' ? (
                // Small triangle Pine
                <polygon points="50,42 38,62 62,62" fill={leafColor} />
              ) : type === 'sakura' ? (
                // Soft fluffy pink cloud
                <circle cx="50" cy="54" r="14" fill={leafColor} />
              ) : type === 'willow' ? (
                // Weeping strands
                <g>
                  <circle cx="50" cy="54" r="13" fill={leafColor} opacity="0.9" />
                  <path d="M 42 56 C 41 64, 42 68, 41 72 M 58 56 C 59 64, 58 68, 59 72" stroke={leafColor} strokeWidth="2" strokeLinecap="round" fill="none" />
                </g>
              ) : type === 'baobab' ? (
                // Bulky wide crown
                <g>
                  <path d="M 50 84 Q 50 68 50 58" stroke={trunkColor} strokeWidth="10" strokeLinecap="round" />
                  <ellipse cx="50" cy="50" rx="18" ry="10" fill={leafColor} />
                </g>
              ) : (
                // Standard round / Maple / Ginkgo
                <circle cx="50" cy="52" r="15" fill={leafColor} />
              )}
            </motion.g>
          </g>
        );

      case 'medium':
        return (
          <g>
            {/* Soil Mound */}
            <ellipse cx="50" cy="84" rx="26" ry="6" fill="#5d4037" />

            {/* Medium trunk with small split */}
            <motion.path
              d="M 50 84 L 50 65 Q 46 58 42 52 M 50 65 Q 54 58 58 50"
              stroke={trunkColor}
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={transition}
            />

            {/* Foliage cluster */}
            <motion.g
              initial={{ scale: 0, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ delay: 0.15, ...transition }}
            >
              {type === 'pine' ? (
                // Double-deck pine tree
                <g fill={leafColor}>
                  <polygon points="50,28 35,52 65,52" />
                  <polygon points="50,44 30,64 70,64" />
                </g>
              ) : type === 'sakura' ? (
                // Overlapping pink blossoms
                <g fill={leafColor}>
                  <circle cx="50" cy="44" r="18" />
                  <circle cx="40" cy="52" r="12" opacity="0.95" />
                  <circle cx="60" cy="50" r="13" opacity="0.95" />
                </g>
              ) : type === 'maple' ? (
                // Textured orange canopy
                <g fill={leafColor}>
                  <circle cx="50" cy="42" r="17" />
                  <circle cx="38" cy="50" r="13" />
                  <circle cx="62" cy="48" r="14" />
                  {/* Accent bits */}
                  <circle cx="50" cy="35" r="5" fill="#f57c00" />
                </g>
              ) : type === 'ginkgo' ? (
                // Golden Ginkgo
                <g fill={leafColor}>
                  <ellipse cx="50" cy="42" rx="19" ry="15" />
                  <ellipse cx="40" cy="52" rx="13" ry="11" />
                  <ellipse cx="60" cy="50" rx="14" ry="12" />
                </g>
              ) : type === 'willow' ? (
                // Weeping lines
                <g>
                  <circle cx="50" cy="44" r="17" fill={leafColor} />
                  <circle cx="38" cy="52" r="13" fill={leafColor} opacity="0.9" />
                  <circle cx="62" cy="50" r="13" fill={leafColor} opacity="0.9" />
                  {/* Hanging willow vines */}
                  <path d="M 33 54 Q 31 68 33 76 M 45 48 Q 43 65 44 78 M 55 48 Q 57 66 56 78 M 67 52 Q 69 66 68 75" stroke={leafColor} strokeWidth="2" strokeLinecap="round" fill="none" />
                </g>
              ) : (
                // Baobab chunky trunk and leaf patches
                <g>
                  <ellipse cx="40" cy="46" rx="14" ry="10" fill={leafColor} />
                  <ellipse cx="60" cy="44" rx="15" ry="11" fill={leafColor} />
                  <ellipse cx="50" cy="38" rx="12" ry="9" fill={leafColor} />
                </g>
              )}
            </motion.g>
          </g>
        );

      case 'mature':
      case 'special':
        const isSpecial = stage === 'special';
        return (
          <g>
            {/* Soil Base with dynamic Grass details */}
            <ellipse cx="50" cy="84" rx="28" ry="6.5" fill="#4d342e" />
            <ellipse cx="50" cy="84" rx="25" ry="5" fill="#81c784" opacity="0.3" />
            
            {/* Grass tufts */}
            <path d="M 36 81 L 38 78 L 40 82 M 60 83 L 61 79 L 63 82" stroke="#81c784" strokeWidth="1.5" strokeLinecap="round" fill="none" />

            {/* Mature Trunk Structure */}
            <motion.path
              d="M 50 84 L 50 60 C 50 54, 42 46, 36 42 M 50 56 C 50 50, 58 44, 64 38 M 50 72 Q 47 64 42 61"
              stroke={trunkColor}
              strokeWidth="7"
              strokeLinecap="round"
              fill="none"
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={transition}
            />

            {/* Lush Overlapping Canopy */}
            <motion.g
              initial={{ scale: 0, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ delay: 0.15, ...transition }}
            >
              {type === 'pine' ? (
                <g fill={isSpecial ? specialColor : leafColor}>
                  {/* Layered Majestic Pine */}
                  <polygon points="50,15 32,40 68,40" />
                  <polygon points="50,30 26,55 74,55" />
                  <polygon points="50,46 20,70 80,70" />
                  {/* Small trunk reveal base */}
                  {isSpecial && <polygon points="50,15 32,40 68,40" fill={colorOverride ? 'rgba(255,255,255,0.3)' : "#a7f3d0"} opacity="0.4" />}
                </g>
              ) : type === 'sakura' ? (
                <g fill={isSpecial ? (colorOverride || '#f48fb1') : leafColor}>
                  {/* Beautiful big cloud sakura */}
                  <circle cx="50" cy="34" r="21" />
                  <circle cx="34" cy="42" r="16" opacity="0.95" />
                  <circle cx="66" cy="40" r="17" opacity="0.95" />
                  <circle cx="42" cy="26" r="14" opacity="0.9" />
                  <circle cx="58" cy="25" r="15" opacity="0.9" />
                  {/* Extra blossom highlights */}
                  <circle cx="50" cy="30" r="8" fill={colorOverride ? 'rgba(255,255,255,0.4)' : "#ffccd5"} />
                  <circle cx="35" cy="42" r="5" fill={colorOverride ? 'rgba(255,255,255,0.4)' : "#ffccd5"} />
                  <circle cx="65" cy="38" r="5" fill={colorOverride ? 'rgba(255,255,255,0.4)' : "#ffccd5"} />
                </g>
              ) : type === 'maple' ? (
                <g fill={isSpecial ? (colorOverride || '#ffb74d') : leafColor}>
                  <circle cx="50" cy="32" r="20" />
                  <circle cx="33" cy="42" r="15" />
                  <circle cx="67" cy="40" r="16" />
                  <circle cx="44" cy="24" r="13" />
                  <circle cx="56" cy="24" r="14" />
                  {/* Dynamic Autumn shading */}
                  <circle cx="50" cy="28" r="9" fill={colorOverride ? 'rgba(255,255,255,0.3)' : "#ffab00"} opacity="0.85" />
                  <circle cx="35" cy="40" r="6" fill={colorOverride ? 'rgba(0,0,0,0.15)' : "#ff6d00"} opacity="0.9" />
                  <circle cx="65" cy="38" r="6" fill={colorOverride ? 'rgba(0,0,0,0.15)' : "#ff6d00"} opacity="0.9" />
                </g>
              ) : type === 'ginkgo' ? (
                <g fill={isSpecial ? (colorOverride || '#fff59d') : leafColor}>
                  <ellipse cx="50" cy="34" rx="22" ry="18" />
                  <ellipse cx="32" cy="44" rx="16" ry="13" />
                  <ellipse cx="68" cy="42" rx="17" ry="14" />
                  <ellipse cx="42" cy="25" rx="15" ry="12" />
                  <ellipse cx="58" cy="25" rx="16" ry="13" />
                  {/* Golden shadows */}
                  <ellipse cx="50" cy="32" rx="10" ry="8" fill={colorOverride ? 'rgba(255,255,255,0.3)' : "#ffd600"} opacity="0.9" />
                  <ellipse cx="34" cy="43" rx="7" ry="6" fill={colorOverride ? 'rgba(255,255,255,0.3)' : "#ffd600"} opacity="0.9" />
                </g>
              ) : type === 'willow' ? (
                <g>
                  <g fill={isSpecial ? (colorOverride || '#e040fb') : leafColor}>
                    <circle cx="50" cy="34" r="20" />
                    <circle cx="33" cy="44" r="15" opacity="0.95" />
                    <circle cx="67" cy="42" r="16" opacity="0.95" />
                    <circle cx="42" cy="25" r="14" opacity="0.9" />
                    <circle cx="58" cy="25" r="15" opacity="0.9" />
                  </g>
                  {/* Drooping willow branches */}
                  <g stroke={isSpecial ? (colorOverride ? 'rgba(255,255,255,0.6)' : '#f3e5f5') : (colorOverride ? 'rgba(0,0,0,0.2)' : '#1b5e20')} strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.8">
                    <path d="M 24 45 Q 20 62 21 78 M 32 46 Q 28 65 29 81 M 42 42 Q 38 68 39 84 M 50 38 Q 48 70 49 84 M 58 40 Q 61 68 60 84 M 68 44 Q 72 65 71 80 M 76 46 Q 80 62 79 77" />
                  </g>
                </g>
              ) : (
                // Baobab Giant Canopy
                <g fill={isSpecial ? (colorOverride || '#e0f7fa') : leafColor}>
                  <ellipse cx="32" cy="36" rx="18" ry="13" />
                  <ellipse cx="68" cy="32" rx="19" ry="14" />
                  <ellipse cx="50" cy="26" rx="20" ry="14" />
                  <ellipse cx="50" cy="40" rx="14" ry="10" />
                  {/* Magical baobab inner lights */}
                  {isSpecial && <circle cx="50" cy="26" r="6" fill={colorOverride ? 'rgba(255,255,255,0.6)' : "#00e5ff"} opacity="0.6" />}
                </g>
              )}
            </motion.g>

            {/* Special glowing halo and ambient floating dots/sparkles */}
            {isSpecial && (
              <g>
                {/* Subtle soft glowing pulse halo background */}
                <motion.circle
                  cx="50"
                  ui-id="glow-ring"
                  cy="42"
                  r="36"
                  stroke={specialColor}
                  strokeWidth="0.8"
                  fill="none"
                  opacity="0.3"
                  animate={{ scale: [0.95, 1.1, 0.95], opacity: [0.2, 0.5, 0.2] }}
                  transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
                />

                {/* Floating sparkling stars / dust */}
                <motion.circle
                  cx="25"
                  cy="32"
                  r="2.2"
                  fill="#fff"
                  animate={{ y: [0, -8, 0], opacity: [0.3, 1, 0.3], scale: [0.8, 1.3, 0.8] }}
                  transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
                />
                <motion.circle
                  cx="74"
                  cy="26"
                  r="1.8"
                  fill={specialColor}
                  animate={{ y: [0, -12, 0], opacity: [0.2, 1, 0.2], scale: [0.7, 1.4, 0.7] }}
                  transition={{ repeat: Infinity, duration: 3.2, delay: 0.5, ease: 'easeInOut' }}
                />
                <motion.circle
                  cx="48"
                  cy="16"
                  r="2"
                  fill="#fff"
                  animate={{ x: [-3, 3, -3], y: [0, -6, 0], opacity: [0.4, 1, 0.4] }}
                  transition={{ repeat: Infinity, duration: 2.8, delay: 0.8, ease: 'easeInOut' }}
                />
                <motion.circle
                  cx="38"
                  cy="62"
                  r="1.5"
                  fill={specialColor}
                  animate={{ y: [0, -7, 0], opacity: [0.1, 0.9, 0.1] }}
                  transition={{ repeat: Infinity, duration: 2.2, delay: 1.2, ease: 'easeInOut' }}
                />
              </g>
            )}
          </g>
        );

      default:
        return null;
    }
  };

  return (
    <motion.div
      key={`${type}-${stage}`}
      initial={animate ? { scale: 0.75, opacity: 0.8, y: 8 } : false}
      animate={animate ? { scale: 1, opacity: 1, y: 0 } : false}
      transition={{ type: 'spring', stiffness: 140, damping: 14 }}
      className={`flex items-center justify-center relative ${sizeClasses[size]}`}
    >
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full drop-shadow-md overflow-visible"
        xmlns="http://www.w3.org/2000/svg"
      >
        {renderTreeSVG()}
      </svg>
    </motion.div>
  );
}
