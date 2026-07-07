export type TreeType = 'pine' | 'sakura' | 'maple' | 'ginkgo' | 'willow' | 'baobab';

export type TreeStage = 'seed' | 'small' | 'medium' | 'mature' | 'special' | 'withered';

export interface PlantedTree {
  id: string;
  type: TreeType;
  stage: TreeStage;
  durationSeconds: number;
  timestamp: number; // ms since epoch
  colorOverride?: string;
}

export interface SessionLog {
  id: string;
  timestamp: number;
  durationSeconds: number;
  treesPlantedCount: number;
  treeType: TreeType;
  completed: boolean;
  extraTimeSeconds: number;
}

export interface TreeDefinition {
  type: TreeType;
  name: string;
  colors: {
    leaves: string;
    trunk: string;
    special?: string;
  };
  description: string;
}

export const TREE_DEFINITIONS: Record<TreeType, TreeDefinition> = {
  pine: {
    type: 'pine',
    name: 'Evergreen Pine',
    colors: {
      leaves: '#2e7d32', // Emerald green
      trunk: '#5d4037', // Brown
      special: '#1b5e20', // Forest dark green
    },
    description: 'A resilient pine tree representing steady focus.',
  },
  sakura: {
    type: 'sakura',
    name: 'Cherry Blossom',
    colors: {
      leaves: '#ec407a', // Rosy pink
      trunk: '#4e342e', // Deep brown
      special: '#f48fb1', // Pastel baby pink
    },
    description: 'A delicate Sakura tree that blooms when you find peace.',
  },
  maple: {
    type: 'maple',
    name: 'Autumn Maple',
    colors: {
      leaves: '#e65100', // Deep orange
      trunk: '#3e2723', // Dark cocoa
      special: '#ffb74d', // Golden yellow-orange
    },
    description: 'An orange maple tree capturing the beauty of change.',
  },
  ginkgo: {
    type: 'ginkgo',
    name: 'Golden Ginkgo',
    colors: {
      leaves: '#fbc02d', // Bright yellow
      trunk: '#5d4037', // Golden brown
      special: '#fff59d', // Lemon chiffon
    },
    description: 'A traditional yellow Ginkgo tree representing longevity.',
  },
  willow: {
    type: 'willow',
    name: 'Mystic Willow',
    colors: {
      leaves: '#7b1fa2', // Royal purple
      trunk: '#263238', // Gunmetal slate
      special: '#e040fb', // Vivid magenta-purple
    },
    description: 'A mystical willow with leaves that shimmer in the dusk.',
  },
  baobab: {
    type: 'baobab',
    name: 'Cosmic Baobab',
    colors: {
      leaves: '#00acc1', // Neon cyan-teal
      trunk: '#37474f', // Deep blue gray
      special: '#80deea', // Ice blue
    },
    description: 'A giant Baobab tree holding cosmic focus energy.',
  },
};
