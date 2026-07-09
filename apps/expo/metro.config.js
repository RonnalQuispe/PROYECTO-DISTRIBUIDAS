// metro.config.js
// Configuración de Metro para funcionar correctamente dentro de un monorepo NPM Workspaces
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

// Ruta raíz del monorepo (dos niveles arriba de apps/expo)
const monorepoRoot = path.resolve(__dirname, '../..');

const config = getDefaultConfig(__dirname);

// Indicar a Metro que debe observar los archivos del monorepo completo
config.watchFolders = [monorepoRoot];

// Resolver prioridad: primero buscar en la carpeta del proyecto, luego en la raíz del monorepo
config.resolver.nodeModulesPaths = [
  path.resolve(__dirname, 'node_modules'),
  path.resolve(monorepoRoot, 'node_modules'),
];

// Asegurar que los paquetes de React y React Native siempre
// se resuelvan desde la misma copia (evita errores de "multiple instances")
config.resolver.extraNodeModules = {
  react: path.resolve(monorepoRoot, 'node_modules/react'),
  'react-native': path.resolve(monorepoRoot, 'node_modules/react-native'),
};

module.exports = config;
