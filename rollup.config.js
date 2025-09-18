const resolve = require('@rollup/plugin-node-resolve');
const peerDepsExternal = require('rollup-plugin-peer-deps-external');
const commonjs = require('@rollup/plugin-commonjs');
const vue = require('rollup-plugin-vue');
const vueJsx = require('@vitejs/plugin-vue-jsx');
const babel = require('@rollup/plugin-babel');
const json = require('@rollup/plugin-json');
const terser = require('@rollup/plugin-terser');
const alias = require('@rollup/plugin-alias');
const path = require('path');

import image from '@rollup/plugin-image';
import typescript from 'rollup-plugin-typescript2';
import scss from 'rollup-plugin-scss';

const extensions = [
	'.mjs',
	'.js',
	'.jsx',
	'.json',
	'.sass',
	'.scss',
	'.css',
	'.vue',
	'.ts',
	'.tsx',
	'.graphql',
];

const customResolver = resolve({
	extensions,
});

module.exports = {
	input: 'src/index.js',
	output: {
		dir: 'dist',
		format: 'esm',
		entryFileNames: '[name].js',
	},
	external: [/node_modules/],
	plugins: [
		peerDepsExternal({
			includeDependencies: true,
		}),
		alias({
			entries: [
				{
					find: '@',
					replacement: path.resolve(__dirname, 'src'),
				},
			],
			customResolver,
		}),
		vue(),
		resolve(),
		commonjs(),
		scss({
			fileName: 'hjcorecomponents.css',
		}),
		vueJsx({
			babelPlugins: [
				['@babel/plugin-proposal-decorators', { version: 'legacy', loose: true }],
				['@babel/plugin-proposal-class-properties'],
			],
		}),
		json(),
		babel({ babelHelpers: 'bundled', extensions: ['tsx'] }),
		typescript({
			tsconfig: './tsconfig.json',
			check: false,
			sourceMap: true,
		}),
		terser(),
		image(),
	],
};
