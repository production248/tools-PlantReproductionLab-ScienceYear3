# 素材、真实种植锚点与修复记录

地上和地下使用同一图像仿射变换。junction 为原始图片内茎根交界的像素坐标，不按图框中心定位。旧 PNG 和 12 张原始 JPG 保留；运行时不用 fetch 或 JSON，读取 js/assets.js。

| 素材 | 当前路径 | 尺寸 | 原图内锚点 x,y |
|---|---|---|---|
| chilli/mother | assets/refined/plants/chilli/mother.png | 463×681 | 225.50, 501.00 |
| chilli/fruit | assets/refined/plants/chilli/fruit.png | 218×506 | 109.00, 506.00 |
| chilli/fruit-open | assets/refined/plants/chilli/fruit-open.png | 217×506 | 108.50, 506.00 |
| chilli/seeds | assets/refined/plants/chilli/seeds.png | 202×211 | 101.00, 211.00 |
| chilli/seed | assets/refined/plants/chilli/seed.png | 65×81 | 32.50, 81.00 |
| chilli/germinated | assets/refined/plants/chilli/germinated.png | 65×121 | 34.00, 67.00 |
| chilli/seedling | assets/refined/plants/chilli/seedling.png | 135×232 | 72.50, 142.00 |
| chilli/young | assets/refined/plants/chilli/young.png | 183×395 | 99.50, 265.00 |
| chilli/flowering | assets/refined/plants/chilli/flowering.png | 330×511 | 170.50, 368.00 |
| chilli/fruiting | assets/refined/plants/chilli/fruiting.png | 350×546 | 172.00, 406.00 |
| hibiscus/mother | assets/refined/plants/hibiscus/mother.png | 452×685 | 245.50, 503.00 |
| hibiscus/branch | assets/refined/plants/hibiscus/branch.png | 270×547 | 48.00, 539.00 |
| hibiscus/cutting | assets/refined/plants/hibiscus/cutting.png | 257×512 | 94.50, 508.00 |
| hibiscus/rooted | assets/refined/plants/hibiscus/rooted.png | 245×515 | 97.00, 415.00 |
| hibiscus/pod | assets/refined/plants/hibiscus/pod.png | 287×426 | 143.50, 426.00 |
| hibiscus/pod-open | assets/refined/plants/hibiscus/pod-open.png | 301×428 | 150.50, 428.00 |
| hibiscus/seeds | assets/refined/plants/hibiscus/seeds.png | 243×266 | 121.50, 266.00 |
| hibiscus/seedling | assets/refined/plants/hibiscus/seedling.png | 286×614 | 156.00, 440.00 |
| snake-plant/mother | assets/refined/plants/snake-plant/mother.png | 397×694 | 173.50, 535.00 |
| snake-plant/leaf | assets/refined/plants/snake-plant/leaf.png | 109×497 | 29.50, 497.00 |
| snake-plant/rooted | assets/refined/plants/snake-plant/rooted.png | 117×529 | 58.00, 479.00 |
| snake-plant/budding | assets/refined/plants/snake-plant/budding.png | 127×537 | 59.50, 479.00 |
| snake-plant/young | assets/refined/plants/snake-plant/young.png | 270×553 | 128.00, 380.00 |
| potato/tuber | assets/refined/plants/potato/tuber.png | 188×271 | 93.00, 250.00 |
| potato/eyes | assets/refined/plants/potato/eyes.png | 189×281 | 93.50, 266.00 |
| potato/sprouting | assets/refined/plants/potato/sprouting.png | 179×505 | 95.50, 242.00 |
| potato/young | assets/refined/plants/potato/young.png | 274×566 | 133.00, 301.00 |
| potato/mature | assets/refined/plants/potato/mature.png | 414×585 | 220.00, 412.00 |
| banana/mother | assets/refined/plants/banana/mother.png | 490×736 | 274.50, 591.00 |
| banana/sucker | assets/refined/plants/banana/sucker.png | 129×351 | 64.50, 245.00 |
| banana/young | assets/refined/plants/banana/young.png | 298×477 | 138.50, 330.00 |
| banana/mature | assets/refined/plants/banana/mature.png | 446×734 | 238.50, 570.00 |
| fern/mother | assets/refined/plants/fern/mother.png | 573×653 | 328.00, 450.00 |
| fern/frond | assets/refined/plants/fern/frond.png | 203×600 | 101.50, 600.00 |
| fern/sporangia | assets/refined/plants/fern/sporangia.png | 175×137 | 87.50, 137.00 |
| fern/prothallus | assets/refined/plants/fern/prothallus.png | 212×179 | 101.00, 88.00 |
| fern/young | assets/refined/plants/fern/young.png | 286×411 | 131.50, 285.00 |
| water-spinach/mother | assets/refined/plants/water-spinach/mother.png | 599×648 | 285.50, 470.00 |
| water-spinach/seeds | assets/refined/plants/water-spinach/seeds.png | 131×119 | 65.50, 119.00 |
| water-spinach/seedling | assets/refined/plants/water-spinach/seedling-full.png | 221×342 | 120.00, 204.00 |
| water-spinach/cutting | assets/refined/plants/water-spinach/cutting.png | 283×513 | 197.00, 493.00 |
| water-spinach/rooted | assets/refined/plants/water-spinach/rooted.png | 271×513 | 140.50, 418.00 |
| onion/mother | assets/refined/plants/onion/mother.png | 431×740 | 232.00, 447.00 |
| onion/seeds | assets/refined/plants/onion/seeds.png | 116×103 | 48.50, 103.00 |
| onion/seedling | assets/refined/plants/onion/seedling.png | 144×437 | 75.50, 267.00 |
| onion/bulb | assets/refined/plants/onion/bulb.png | 217×250 | 108.00, 61.00 |
| onion/sprouted | assets/refined/plants/onion/sprouted.png | 218×576 | 104.50, 234.00 |
| tools/scissors | assets/refined/tools/scissors.png | 341×291 | 191.00, 146.00 |
| tools/watering-can | assets/refined/tools/watering-can.png | 383×316 | 239.50, 122.00 |
| tools/trowel | assets/refined/tools/trowel.png | 291×298 | 42.00, 292.00 |
| tools/beaker | assets/refined/tools/beaker.png | 229×287 | 120.50, 282.00 |
| tools/soil | assets/refined/tools/soil.png | 443×229 | 253.50, 39.00 |
| tools/pot | assets/refined/tools/pot.png | 267×284 | 134.50, 69.00 |
| tools/scissors-upper | assets/refined/tools/scissors-upper.png | 341×291 | 192.50, 146.00 |
| tools/scissors-lower | assets/refined/tools/scissors-lower.png | 341×291 | 191.00, 146.00 |

蕨原叶体另有 surface/rhizoids 分层图片，原始坐标系和尺寸保持一致。蕹菜 seedling-full.png 从原始 water-spinach-assets.jpg 的 [630,344,221,342] 区域提取，补回旧裁切遗失的右叶尖和根尖；保留旧 seedling.png。

scripts/recover-source-assets.ps1 重建完整蕹菜幼苗，scripts/refine-assets.ps1 从保留 PNG 重建透明修正图，scripts/update-asset-records.mjs 更新哈希和本清单。所有脚本仅供维护，不是双击 index.html 的运行依赖。
