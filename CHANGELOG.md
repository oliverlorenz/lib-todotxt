## [3.0.2](https://github.com/oliverlorenz/lib-todotxt/compare/v3.0.1...v3.0.2) (2026-12-09)

### Bug Fixes

* **deps:** bump markdown-it and markdownlint-cli2 ([#41](https://github.com/oliverlorenz/lib-todotxt/issues/41)) ([bdaf800](https://github.com/oliverlorenz/lib-todotxt/commit/bdaf80001971ea6d54e12f346b08c06ae7af8e53))
* set package.json license to MIT to match the LICENSE file ([#55](https://github.com/oliverlorenz/lib-todotxt/issues/55)) ([32723aa](https://github.com/oliverlorenz/lib-todotxt/commit/32723aa754b0bfc3baf2c538d4e9926d9e626143)), closes [#46](https://github.com/oliverlorenz/lib-todotxt/issues/46)

## [3.0.1](https://github.com/oliverlorenz/lib-todotxt/compare/v3.0.0...v3.0.1) (2026-06-24)

### Bug Fixes

* export TodoTxtChangeListener and Unsubscribe from package root ([#17](https://github.com/oliverlorenz/lib-todotxt/issues/17)) ([36d3c4b](https://github.com/oliverlorenz/lib-todotxt/commit/36d3c4bf396283adfd9034c6bb844e64c492dc43)), closes [#16](https://github.com/oliverlorenz/lib-todotxt/issues/16)

## [3.0.0](https://github.com/oliverlorenz/lib-todotxt/compare/v2.0.0...v3.0.0) (2026-06-24)

### ⚠ BREAKING CHANGES

* add onChanged subscription to TodoTxtStorage port (#15)

### Features

* add onChanged subscription to TodoTxtStorage port ([#15](https://github.com/oliverlorenz/lib-todotxt/issues/15)) ([7555289](https://github.com/oliverlorenz/lib-todotxt/commit/755528945b90f09167458bc897341207d2c90acd)), closes [#14](https://github.com/oliverlorenz/lib-todotxt/issues/14)

## [2.0.0](https://github.com/oliverlorenz/lib-todotxt/compare/v1.0.0...v2.0.0) (2026-06-22)

### ⚠ BREAKING CHANGES

* extract file-system adapter into its own package (#13)

### Features

* extract file-system adapter into its own package ([#13](https://github.com/oliverlorenz/lib-todotxt/issues/13)) ([ed2baf4](https://github.com/oliverlorenz/lib-todotxt/commit/ed2baf42901c8ed0f2ea53a49bdb1ad012f7bada)), closes [#12](https://github.com/oliverlorenz/lib-todotxt/issues/12) [oliverlorenz/lib-todotxt-filesystem-adapter#11](https://github.com/oliverlorenz/lib-todotxt-filesystem-adapter/issues/11)

## 1.0.0 (2026-06-22)

### Features

* add hexagonal todo.txt core with parser, storage port and adapters ([#11](https://github.com/oliverlorenz/lib-todotxt/issues/11)) ([5fcedaa](https://github.com/oliverlorenz/lib-todotxt/commit/5fcedaa3cbfa53dab8ea290f57373997122d0eed)), closes [#10](https://github.com/oliverlorenz/lib-todotxt/issues/10)
