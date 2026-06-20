import { useEffect, useRef, useState, useCallback } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import OpeningScreen from '../components/game/OpeningScreen'
import HUD from '../components/game/HUD'
import WorldOverlay from '../components/game/WorldOverlay'
import InfoOverlay from '../components/game/InfoOverlay'

const ENV_MODELS = {
  coralReefSet: '/assets/models/coral-reef-set.glb',
  rockKenney: '/assets/models/rock-kenney.glb',
  rockFlatKenney: '/assets/models/rock-flat-kenney.glb',
  tallGrass: '/assets/models/tall-grass.glb',
  chestGold: '/assets/models/chest-gold.glb',
}

const ASSETS = {
  agamSprite: '/assets/agam.png',
  sharkPhoto: '/assets/fish/shark-real.png',
  pufferPhoto: '/assets/fish/puffer-real.jpg',
  tropicalFishPhoto: '/assets/fish/tropical-real.jpg',
  whalePhoto: '/assets/fish/whale-real.jpg',
  octopusPhoto: '/assets/fish/octopus-real.jpg',
  sandTexture: '/assets/textures/coast_sand_01_diff_1k.jpg',
  frida1: '/assets/art/frida-1.png',
  frida2: '/assets/art/frida-2.png',
  frida3: '/assets/art/frida-3.png',
  vangogh1: '/assets/art/vangogh-1.jpg',
  vangogh2: '/assets/art/vangogh-2.jpg',
  vangogh3: '/assets/art/vangogh-3.jpg',
  picasso1: '/assets/art/picasso-1.jpg',
  picasso2: '/assets/art/picasso-2.jpg',
  picasso3: '/assets/art/picasso-3.jpg',
  qrCode: '/assets/qr-placeholder.png',
  qrLink: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  sharkModel: '/assets/models/shark.glb',
  pufferModel: '/assets/models/puffer.glb',
  fishModel: '/assets/models/fish.glb',
  whaleModel: '/assets/models/whale.glb',
  octopusModel: '/assets/models/octopus.glb',
  memoryCinema: '/assets/memory/cinema.jpg',
  memoryPool: '/assets/memory/pool.jpg',
  memoryEilatHotel: '/assets/memory/eilat-hotel.jpg',
  memoryAbroadFlight: '/assets/memory/abroad-flight.jpg',
  memoryKinneret: '/assets/memory/kinneret.jpg',
  memoryWaterPark: '/assets/memory/water-park.jpg',
}

const FINISH_BUBBLES = Array.from({ length: 12 }, () => ({
  size: 14 + Math.random() * 26,
  left: Math.random() * 100,
  duration: 7 + Math.random() * 7,
  delay: Math.random() * 6,
}))

const WORLD_CAMERAS = [
  {
    desktop: { position: [0, 3, 12], target: [0, 0, 0] },
    mobile: { position: [0, 3.4, 13.4], target: [0, 0.2, 0] },
  },
  {
    desktop: { position: [0, 3.3, 14.4], target: [0, 1.5, -0.2] },
    mobile: { position: [0, 4.2, 16.8], target: [0, 1.4, -0.2] },
  },
  {
    desktop: { position: [0, 3, 14], target: [0, 1, 0] },
    mobile: { position: [0, 3.4, 15.8], target: [0, 1, 0] },
  },
]

const MEMORY_CATEGORIES = [
  {
    id: 'cinema',
    title: 'בִּקּוּר בַּקּוֹלְנוֹעַ',
    imageUrl: ASSETS.memoryCinema,
    matchText: 'אֲגַם תֵּלֵךְ בַּקַּיִץ לִצְפּוֹת בְּסֶרֶט בַּקּוֹלְנוֹעַ — עִם פּוֹפְּקוֹרְן וְחִיּוּךְ גָּדוֹל.',
  },
  {
    id: 'pool',
    title: 'בָּאוּלִינְג',
    imageUrl: ASSETS.memoryPool,
    matchText: 'אָגָם תְּבַקֵּר בְּבָאוּלִינְג עִם הַמִּשְׁפָּחָה',
  },
  {
    id: 'eilat-hotel',
    title: 'חֻפְשָׁה בְּבֵית מָלוֹן בְּאֵילַת',
    imageUrl: ASSETS.memoryEilatHotel,
    matchText: 'אֲגַם תִּסַּע לְאֵילַת וְתֵהָנֶה מֵחֻפְשָׁה בְּבֵית מָלוֹן קָרוֹב לַיָּם.',
  },
  {
    id: 'abroad',
    title: 'נְסִיעָה לַחוּ״ל',
    imageUrl: ASSETS.memoryAbroadFlight,
    matchText: 'אֲגַם גַּם תַּטּוּס לַחוּ״ל, לְגַלּוֹת מְקוֹמוֹת חֲדָשִׁים וּלְצַבֵּר חֲווָיוֹת.',
  },
  {
    id: 'kinneret',
    title: 'חֻפְשָׁה עַל שְׂפַת הַכִּנֶּרֶת',
    imageUrl: ASSETS.memoryKinneret,
    matchText: 'אֲגַם תְּבַלֶּה גַּם עַל שְׂפַת הַכִּנֶּרֶת, בְּנוֹף יָפֶה וּבְרוּחַ קַיִּצִית נְעִימָה.',
  },
  {
    id: 'water-park',
    title: 'פַּארְק מַיִם',
    imageUrl: ASSETS.memoryWaterPark,
    matchText: 'אֲגַם תִּקְפֹּץ לְפַארְק מַיִם לְיוֹם מָלֵא מַגְלָשׁוֹת, צְחוֹק וְהַרְפַּתְקָאוֹת.',
  },
]

const AQUARIUM_CREATURES = [
  {
    key: 'shark',
    title: 'כָּרִישׁ לָבָן',
    text: 'כְּרִישֵׁי שׁוּנִית הֵם שַׂחְיָנִים מְצוּיָּנִים שֶׁחַיִּים בְּיַמִּים חַמִּים. הֵם מְסַיְּרִים בֵּין הָאַלְמוֹגִים וּמְחַפְּשִׂים דָּגִים קְטַנִּים. אַל דְּאָגָה — בָּאַקְוַרְיוּם שֶׁלָּנוּ הֵם רְעֵבִים רַק לְיֶדַע!',
    overlayType: 'fish',
    imageUrl: ASSETS.sharkPhoto,
    model: ASSETS.sharkModel,
    position: [-3.5, 1.2, 2.5],
    rotationY: Math.PI / 4,
    scale: 0.5,
  },
  {
    key: 'puffer',
    title: 'אַבּוּ נַפְחָא',
    text: 'הַכִּירוּ אֶת אַבּוּ נַפְחָא! (הַשֵּׁם הָרִשְׁמִי שֶׁלּוֹ בְּעִבְרִית הוּא נַפְחִית אוֹ דַּג נַפְחָא).\n\nדַּמְיְנוּ דָּג קָטָן וְחָמוּד שֶׁשּׂוֹחֶה לוֹ בַּיָּם, אֲבָל בְּרֶגַע שֶׁהוּא נִבְהָל אוֹ מַרְגִּישׁ סַכָּנָה – בּוּם! הוּא הוֹפֵךְ לְבַּלּוֹן עָגוֹל, גָּדוֹל וּמָלֵא בְּקוֹצִים!',
    overlayType: 'fish',
    imageUrl: ASSETS.pufferPhoto,
    model: ASSETS.pufferModel,
    position: [4, 0.9, -1.5],
    rotationY: -Math.PI / 3,
    scale: 0.32,
  },
  {
    key: 'tropical-fish',
    title: 'דָּג טְרוֹפִּי',
    text: 'דָּגִים טְרוֹפִּיִּים צִבְעוֹנִיִּים חַיִּים בְּשׁוּנִיּוֹת אַלְמוֹגִים חַמּוֹת. הֵם שׂוֹחִים בִּלְהָקוֹת קְטַנּוֹת וּמְאִירִים אֶת הַיָּם בִּגְוָנִים שֶׁל כָּתוֹם, צָהֹב וְכָחוֹל.',
    overlayType: 'fish',
    imageUrl: ASSETS.tropicalFishPhoto,
    model: ASSETS.fishModel,
    position: [-1.5, 2.3, -3.5],
    rotationY: Math.PI / 6,
    scale: 0.38,
  },
  {
    key: 'whale',
    title: 'לִוְיָתָן',
    text: 'הַלִּוְיָתָן הוּא אֶחָד מִבַּעֲלֵי הַחַיִּים הַגְּדוֹלִים בְּיוֹתֵר עַל כַּדּוּר הָאָרֶץ! לְמָרוֹת גָּדְלוֹ הָעָצוּם, הוּא אוֹכֵל בְּעִקָּר פְּלַנְקְטוֹן קָטָן וְשׂוֹחֶה בַּעֲדִינוּת בַּיַּמִּים הָעֲמֻקִּים.',
    overlayType: 'fish',
    imageUrl: ASSETS.whalePhoto,
    model: ASSETS.whaleModel,
    position: [0.5, 1.6, -5.5],
    rotationY: 0,
    scale: 0.8,
  },
  {
    key: 'octopus',
    title: 'תַּמְנוּן',
    text: 'לַתַּמְנוּן שְׁמוֹנֶה זְרוֹעוֹת חֲכָמוֹת שֶׁיְּכוֹלוֹת לִפְתֹּחַ צִדְפּוֹת וְלִטְפֹּס עַל סְלָעִים. הוּא יוֹדֵעַ לְהִסְתַּוּוֹת וּלְשַׁנּוֹת צֶבַע כְּדֵי לְהִתְחַבֵּא מִטּוֹרְפִים!',
    overlayType: 'fish',
    imageUrl: ASSETS.octopusPhoto,
    model: ASSETS.octopusModel,
    position: [3.5, 1.1, 3.5],
    rotationY: -Math.PI / 2,
    scale: 0.45,
  },
]

const FRIDA_BIO = `פְרִידָה קָאלוֹ נֶחְשֶׁבֶת לְאַחַת הָאֳמָנִיּוֹת הַגְּדוֹלוֹת וְהַמַּשְׁפִּיעוֹת, וִידוּעָה בִּזְכוּת צִיּוּרֵי הַדְּיוֹקָן הָעַצְמִי שֶׁלָּהּ (צִיּוּרִים שֶׁבָּהֶם צִיְּרָה אֶת עַצְמָהּ). הִיא הָפְכָה אֶת הַגַּבָּה הַמְּחֻבֶּרֶת שֶׁלָּהּ לְסִימַן הַהֶכֵּר שֶׁלָּהּ, וְהִדְגִּישָׁה אוֹתָהּ בְּצִיּוּרֶיהָ בְּמִכְוָן כְּדֵי לְסַמֵּל קַבָּלָה עַצְמִית וְיֹפִי מְיֻחָד.

אֶפְשָׁר לַחְשֹׁב עַל הַגַּבָּה שֶׁל פְּרִידָה כַּהֶפֶךְ הַמֻּחְלָט מִ״אוֹת קַיִן״ מֵהַתּוֹרָה: בְּעוֹד שֶׁ״אוֹת קַיִן״ הָיָה סִימָן שֶׁל עֹנֶשׁ וּבוּשָׁה שֶׁנִּתַּן לְקַיִן אַחֲרֵי שֶׁעָשָׂה מַעֲשֶׂה רַע, הַסִּימָן שֶׁל פְּרִידָה הוּא אוֹת שֶׁל גַּאֲוָה! הִיא מְלַמֶּדֶת אוֹתָנוּ שֶׁסִּימָן שֶׁמְּיַחֵד אוֹתָנוּ הוּא לֹא מַשֶּׁהוּ שֶׁצָּרִיךְ לְהִתְבַּיֵּשׁ בּוֹ אוֹ לְהַסְתִּיר, אֶלָּא בְּדִיּוּק מַה שֶּׁהוֹפֵךְ אוֹתָנוּ לְאוֹתֶנְטִיִּים, מְיֻחָדִים וְיָפִים.`

const VAN_GOGH_BIO = `צַיָּר הוֹלַנְדִּי מְפֻרְסָם שֶׁחַי לִפְנֵי כְּ־150 שָׁנָה. וַאן גּוֹךְ יָדוּעַ בְּעִקָּר בִּזְכוּת הַדֶּרֶךְ שֶׁבָּהּ הִשְׁתַּמֵּשׁ בִּצְבָעִים עַזִּים וּבִמְשִׁיכוֹת מִכְחוֹל עָבוֹת, בּוֹלְטוֹת וּמִתְפַּתְּלוֹת. הוּא לֹא נִסָּה לְצַיֵּר דְּבָרִים בְּדִיּוּק כְּפִי שֶׁהֵם נִרְאִים בַּמְּצִיאוּת, אֶלָּא נִסָּה לְהַעֲבִיר אֶת הָרֶגֶשׁ שֶׁלּוֹ דֶּרֶךְ הַצִּיּוּר. בְּצִיּוּרוֹ הַמְּפֻרְסָם ״לֵיל כּוֹכָבִים״, לְמָשָׁל, הַשָּׁמַיִם נִרְאִים כְּאִלּוּ הֵם מִסְתַּחְרְרִים וְזָזִים.`

const PICASSO_BIO = `צַיָּר וּפַסָּל סְפָרַדִּי שֶׁנֶּחְשָׁב לְאֶחָד הָאֳמָנִים הַמַּשְׁפִּיעִים בְּיוֹתֵר בַּמֵּאָה הַ־20. פִּיקָאסוֹ אָהַב לְפָרֵק אֶת מַה שֶׁהוּא רָאָה לִצּוּרוֹת הַנְדָּסִיּוֹת (כְּמוֹ קֻבִּיּוֹת, מְשֻׁלָּשִׁים וְעִגּוּלִים) וְאָז לְהַרְכִּיב אוֹתָם מֵחָדָשׁ בְּצוּרָה מַפְתִּיעָה. הַסִּגְנוֹן הַזֶּה נִקְרָא קוּבִּיזְם. בַּצִּיּוּרִים שֶׁלּוֹ אֶפְשָׁר לִפְעָמִים לִרְאוֹת פָּנִים שֶׁל אָדָם מֵהַצַּד (פְּרוֹפִיל) וּמֵהַחֲזִית בְּעֵת וּבְעוֹנָה אַחַת!`

const ARTISTS = [
  {
    id: 'frida-kahlo',
    name: 'פְרִידָה קָאלוֹ',
    wall: 'center',
    bio: FRIDA_BIO,
    paintings: [
      { title: 'דְּיוֹקָן פְּרִידָה - פְּרָחִים', imageUrl: ASSETS.frida1 },
      { title: 'פְּרִידָה בִּצְבָעִים חַמִּים', imageUrl: ASSETS.frida2 },
      { title: 'פְּרִידָה בְּסִגְנוֹן שָׂמֵחַ', imageUrl: ASSETS.frida3 },
    ],
  },
  {
    id: 'vincent-van-gogh',
    name: 'וִינְסֶנְט וַאן גּוֹךְ',
    wall: 'left',
    bio: VAN_GOGH_BIO,
    paintings: [
      { title: 'לֵיל כּוֹכָבִים', imageUrl: ASSETS.vangogh1 },
      { title: 'חַמָּנִיּוֹת', imageUrl: ASSETS.vangogh2 },
      { title: 'חֲדַר הַשֵּׁנָה בְּאַרְל', imageUrl: ASSETS.vangogh3 },
    ],
  },
  {
    id: 'pablo-picasso',
    name: 'פַּבְלוֹ פִּיקָאסוֹ',
    wall: 'right',
    bio: PICASSO_BIO,
    paintings: [
      { title: 'הָעֲלָמוֹת מֵאָבִינְיוֹן', imageUrl: ASSETS.picasso1 },
      { title: 'שְׁלוֹשָׁה מוּזִיקָאִים', imageUrl: ASSETS.picasso2 },
      { title: 'נַעֲרָה עִם מַנְדּוֹלִינָה', imageUrl: ASSETS.picasso3 },
    ],
  },
]

function loadEnvironmentModel(path) {
  const loader = new GLTFLoader()
  return new Promise((resolve, reject) => {
    loader.load(path, (gltf) => resolve(gltf.scene), undefined, reject)
  })
}

function scatterOnFloor(template, group, count, options = {}) {
  const {
    spreadX = 16,
    spreadZ = 16,
    baseY = -2,
    minScale = 0.5,
    maxScale = 1.2,
    yJitter = 0,
  } = options

  const clones = []
  for (let i = 0; i < count; i += 1) {
    const clone = template.clone()
    const scale = minScale + Math.random() * (maxScale - minScale)
    clone.scale.setScalar(scale)
    clone.position.set(
      (Math.random() - 0.5) * spreadX,
      baseY + Math.random() * yJitter,
      (Math.random() - 0.5) * spreadZ,
    )
    clone.rotation.y = Math.random() * Math.PI * 2
    clone.rotation.x = (Math.random() - 0.5) * 0.25
    clone.rotation.z = (Math.random() - 0.5) * 0.25
    group.add(clone)
    clones.push(clone)
  }
  return clones
}

function disposeObject(obj) {
  obj.traverse((child) => {
    if (child.geometry) child.geometry.dispose()
    if (child.material) {
      if (Array.isArray(child.material)) {
        child.material.forEach((m) => {
          if (m.map) m.map.dispose()
          m.dispose()
        })
      } else {
        if (child.material.map) child.material.map.dispose()
        child.material.dispose()
      }
    }
  })
}

function createWallLabelTexture(text, options = {}) {
  const {
    width = 1024,
    height = 512,
    background = '#ffffff',
    foreground = '#1f2937',
    border = '#f59e0b',
  } = options
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  ctx.fillStyle = background
  ctx.fillRect(0, 0, width, height)

  ctx.strokeStyle = border
  ctx.lineWidth = 24
  ctx.strokeRect(12, 12, width - 24, height - 24)

  ctx.fillStyle = foreground
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.direction = 'rtl'
  ctx.font = 'bold 96px sans-serif'
  ctx.fillText(text, width / 2, height / 2)

  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

function getWorldCamera(index) {
  const fallback = WORLD_CAMERAS[0]
  const worldCamera = WORLD_CAMERAS[index] ?? fallback
  const useMobile = typeof window !== 'undefined' && window.innerWidth < 768
  return useMobile ? worldCamera.mobile ?? worldCamera.desktop : worldCamera.desktop
}

function drawRoundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + width - r, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + r)
  ctx.lineTo(x + width, y + height - r)
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height)
  ctx.lineTo(x + r, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function createMemoryCardBackTexture() {
  const width = 700
  const height = 980
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  drawRoundedRect(ctx, 24, 24, width - 48, height - 48, 92)
  const bgGradient = ctx.createLinearGradient(0, 0, 0, height)
  bgGradient.addColorStop(0, '#5563cf')
  bgGradient.addColorStop(1, '#2d3478')
  ctx.fillStyle = bgGradient
  ctx.fill()

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'
  ctx.lineWidth = 10
  drawRoundedRect(ctx, 46, 46, width - 92, height - 92, 78)
  ctx.stroke()

  const halo = ctx.createRadialGradient(width / 2, height * 0.42, 24, width / 2, height * 0.42, 170)
  halo.addColorStop(0, 'rgba(255, 255, 255, 0.35)')
  halo.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = halo
  drawRoundedRect(ctx, 110, 180, width - 220, height - 360, 120)
  ctx.fill()

  // Minimal central icon for clean kid-friendly back side.
  ctx.fillStyle = '#fef3c7'
  ctx.beginPath()
  ctx.arc(width / 2, height * 0.47, 62, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)'
  ctx.lineWidth = 18
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(width / 2, height * 0.62)
  ctx.lineTo(width / 2, height * 0.74)
  ctx.stroke()

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function createMemoryCardFrameTexture() {
  const width = 700
  const height = 980
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  drawRoundedRect(ctx, 20, 20, width - 40, height - 40, 94)
  ctx.fillStyle = 'rgba(12, 20, 54, 0.25)'
  ctx.fill()

  drawRoundedRect(ctx, 6, 6, width - 12, height - 12, 106)
  const borderGradient = ctx.createLinearGradient(0, 0, 0, height)
  borderGradient.addColorStop(0, '#fdf7ff')
  borderGradient.addColorStop(1, '#e6e8ff')
  ctx.fillStyle = borderGradient
  ctx.fill()

  ctx.globalCompositeOperation = 'destination-out'
  drawRoundedRect(ctx, 58, 58, width - 116, height - 116, 76)
  ctx.fill()
  ctx.globalCompositeOperation = 'source-over'

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function applyTextureCover(texture, targetAspect) {
  if (!texture?.image) return
  const imageAspect = texture.image.width / texture.image.height
  texture.wrapS = THREE.ClampToEdgeWrapping
  texture.wrapT = THREE.ClampToEdgeWrapping
  if (imageAspect > targetAspect) {
    const repeatX = targetAspect / imageAspect
    texture.repeat.set(repeatX, 1)
    texture.offset.set((1 - repeatX) / 2, 0)
  } else {
    const repeatY = imageAspect / targetAspect
    texture.repeat.set(1, repeatY)
    texture.offset.set(0, (1 - repeatY) / 2)
  }
}

function shuffleArray(array) {
  const out = [...array]
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export default function Game() {
  const containerRef = useRef(null)
  const rendererRef = useRef(null)
  const sceneRef = useRef(null)
  const cameraRef = useRef(null)
  const controlsRef = useRef(null)
  const mixersRef = useRef([])
  const interactiveObjectsRef = useRef([])
  const agamSpriteRef = useRef(null)
  const worldGroupRef = useRef(null)
  const worldIndexRef = useRef(0)
  const raycasterRef = useRef(new THREE.Raycaster())
  const mouseRef = useRef(new THREE.Vector2())
  const hoveredRef = useRef(null)
  const animatablesRef = useRef([])
  const clockRef = useRef(new THREE.Clock())
  const animationIdRef = useRef(null)
  const memoryResolveTimeoutRef = useRef(null)
  const memoryGameRef = useRef({
    cardsById: new Map(),
    firstCardId: null,
    secondCardId: null,
    matchedCardIds: new Set(),
    locked: false,
  })

  const [gameState, setGameState] = useState('opening')
  const [worldIndex, setWorldIndex] = useState(0)
  const [selectedObject, setSelectedObject] = useState(null)
  const [showWorldBanner, setShowWorldBanner] = useState(false)
  const [memoryFeedback, setMemoryFeedback] = useState('')

  const buildMemoryMatchOverlay = useCallback((categoryId) => {
    const category = MEMORY_CATEGORIES.find((item) => item.id === categoryId)
    if (!category) return null
    return {
      title: category.title,
      text: category.matchText,
      imageUrl: category.imageUrl,
      overlayType: 'memory',
    }
  }, [])

  const addInteractive = useCallback((mesh, content, extraData = {}) => {
    mesh.userData = {
      interactive: true,
      overlayType: content.overlayType,
      content,
      ...extraData,
    }
    interactiveObjectsRef.current.push(mesh)
    return mesh
  }, [])

  const createAgamSprite = useCallback((position) => {
    const loader = new THREE.TextureLoader()
    const texture = loader.load(ASSETS.agamSprite)
    const mat = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      alphaTest: 0.1,
      depthWrite: false,
      sizeAttenuation: true,
    })
    const sprite = new THREE.Sprite(mat)
    sprite.scale.set(2.2, 5.5, 1)
    sprite.renderOrder = 999
    sprite.position.set(...position)
    agamSpriteRef.current = sprite
    return sprite
  }, [])

  const buildWorld0 = useCallback(
    (group) => {
      const scene = sceneRef.current
      scene.background = new THREE.Color('#0a4a7a')
      scene.fog = new THREE.FogExp2('#1a6ba8', 0.022)

      const hemi = new THREE.HemisphereLight('#7ec8e8', '#0a3060', 0.9)
      group.add(hemi)

      const sun = new THREE.DirectionalLight('#b3e5fc', 1.4)
      sun.position.set(3, 12, 5)
      group.add(sun)

      const causticLight = new THREE.PointLight('#88d8ff', 0.6, 15)
      causticLight.position.set(0, 4, 0)
      group.add(causticLight)
      animatablesRef.current.push({
        type: 'caustic',
        light: causticLight,
        baseIntensity: 0.6,
        phase: Math.random() * Math.PI * 2,
      })

      const texLoader = new THREE.TextureLoader()
      const sandTex = texLoader.load(ASSETS.sandTexture)
      sandTex.wrapS = THREE.RepeatWrapping
      sandTex.wrapT = THREE.RepeatWrapping
      sandTex.repeat.set(6, 6)

      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(30, 30),
        new THREE.MeshStandardMaterial({
          map: sandTex,
          color: '#c8b89a',
          roughness: 0.95,
        }),
      )
      floor.rotation.x = -Math.PI / 2
      floor.position.y = -2
      group.add(floor)

      const targetGroup = group
      const targetWorldIndex = 0

      const addFishAnimatable = (fishGroup, bobSpeed, bobPhase) => {
        group.add(fishGroup)
        animatablesRef.current.push({
          obj: fishGroup,
          type: 'fish',
          baseY: fishGroup.position.y,
          speed: bobSpeed ?? 0.5 + Math.random() * 0.5,
          phase: bobPhase ?? Math.random() * Math.PI * 2,
        })
      }

      const gltfLoader = new GLTFLoader()

      const createPufferClickProxy = (fishGroup, model) => {
        model.updateMatrixWorld(true)
        fishGroup.updateMatrixWorld(true)
        const bounds = new THREE.Box3().setFromObject(model)
        const size = bounds.getSize(new THREE.Vector3())
        const centerWorld = bounds.getCenter(new THREE.Vector3())
        const centerLocal = fishGroup.worldToLocal(centerWorld.clone())
        const paddedSize = size.multiplyScalar(1.18)
        const proxy = new THREE.Mesh(
          new THREE.BoxGeometry(
            Math.max(paddedSize.x, 0.5),
            Math.max(paddedSize.y, 0.5),
            Math.max(paddedSize.z, 0.5),
          ),
          new THREE.MeshBasicMaterial({
            transparent: true,
            opacity: 0,
            depthWrite: false,
          }),
        )
        proxy.name = 'puffer-click-proxy'
        proxy.position.copy(centerLocal)
        fishGroup.add(proxy)
        return proxy
      }

      const loadFishModel = (path, fishGroup, content, options = {}) => {
        const {
          scale = 0.5,
          rotationY = -Math.PI / 2,
          position = [0, 1, 0],
          groupRotationY = 0,
          bobSpeed,
          bobPhase,
        } = options

        fishGroup.position.set(...position)
        fishGroup.rotation.y = groupRotationY
        addFishAnimatable(fishGroup, bobSpeed, bobPhase)

        gltfLoader.load(
          path,
          (gltf) => {
            if (
              worldGroupRef.current !== targetGroup ||
              worldIndexRef.current !== targetWorldIndex
            ) {
              return
            }

            const model = gltf.scene
            model.scale.setScalar(scale)
            model.rotation.y = rotationY

            let mainMesh = null
            model.traverse((child) => {
              if (!child.isMesh) return
              if (Array.isArray(child.material)) {
                child.material = child.material.map((mat) => {
                  const cloned = mat.clone()
                  cloned.emissive = new THREE.Color('#000000')
                  cloned.emissiveIntensity = 0
                  return cloned
                })
              } else {
                child.material = child.material.clone()
                child.material.emissive = new THREE.Color('#000000')
                child.material.emissiveIntensity = 0
              }
              if (!mainMesh) mainMesh = child
            })

            fishGroup.add(model)

            if (mainMesh) {
              const interactiveTarget =
                content?.key === 'puffer'
                  ? createPufferClickProxy(fishGroup, model)
                  : mainMesh

              addInteractive(interactiveTarget, content)
              interactiveTarget.userData.hoverMesh = mainMesh
              if (content.overlayType === 'fish') {
                const glowCanvas = document.createElement('canvas')
                glowCanvas.width = 256
                glowCanvas.height = 256
                const glowCtx = glowCanvas.getContext('2d')
                if (glowCtx) {
                  const gradient = glowCtx.createRadialGradient(128, 128, 28, 128, 128, 128)
                  gradient.addColorStop(0, 'rgba(190, 235, 255, 0.9)')
                  gradient.addColorStop(0.45, 'rgba(72, 187, 255, 0.32)')
                  gradient.addColorStop(1, 'rgba(72, 187, 255, 0)')
                  glowCtx.fillStyle = gradient
                  glowCtx.fillRect(0, 0, 256, 256)
                  const glowTexture = new THREE.CanvasTexture(glowCanvas)
                  const glowSprite = new THREE.Sprite(
                    new THREE.SpriteMaterial({
                      map: glowTexture,
                      transparent: true,
                      opacity: 0.26,
                      depthWrite: false,
                      blending: THREE.AdditiveBlending,
                    }),
                  )
                  glowSprite.scale.setScalar(2.7)
                  glowSprite.position.set(0, 0.25, 0)
                  fishGroup.add(glowSprite)
                  interactiveTarget.userData.glow = glowSprite
                  animatablesRef.current.push({
                    type: 'fishGlow',
                    sprite: glowSprite,
                    baseOpacity: 0.2 + Math.random() * 0.08,
                    pulseAmp: 0.04 + Math.random() * 0.02,
                    phase: Math.random() * Math.PI * 2,
                    isHovered: false,
                  })
                }
              }
            }

            if (gltf.animations?.length) {
              const swimClip =
                gltf.animations.find((clip) => /swim/i.test(clip.name)) ??
                gltf.animations[0]
              const mixer = new THREE.AnimationMixer(model)
              const action = mixer.clipAction(swimClip, model)
              action.setLoop(THREE.LoopRepeat, Infinity)
              action.clampWhenFinished = false
              action.play()
              mixersRef.current.push(mixer)
            }
          },
          undefined,
          (error) => console.error(`Failed to load fish model ${path}:`, error),
        )
      }

      AQUARIUM_CREATURES.forEach((creature) => {
        const fishGroup = new THREE.Group()
        loadFishModel(creature.model, fishGroup, creature, {
          position: creature.position,
          rotationY: -Math.PI / 2,
          groupRotationY: creature.rotationY,
          scale: creature.scale,
        })
      })

      const bubbleCount = 70
      const bubbleGeo = new THREE.SphereGeometry(0.08, 8, 8)
      const bubbleMat = new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.45,
        transmission: 0.92,
        iridescence: 1,
        iridescenceIOR: 1.3,
        ior: 1.33,
        roughness: 0.1,
        thickness: 0.5,
      })
      const bubbles = new THREE.InstancedMesh(bubbleGeo, bubbleMat, bubbleCount)
      const bubbleData = []
      for (let i = 0; i < bubbleCount; i += 1) {
        const startY = -2 + Math.random() * 6
        bubbleData.push({
          x: (Math.random() - 0.5) * 12,
          y: startY,
          z: (Math.random() - 0.5) * 12,
          startY,
          speed: 0.3 + Math.random() * 0.5,
          wobblePhase: Math.random() * Math.PI * 2,
          size: 0.5 + Math.random() * 1.0,
        })
      }
      group.add(bubbles)
      animatablesRef.current.push({
        type: 'instancedBubbles',
        mesh: bubbles,
        data: bubbleData,
      })

      const world0AgamSprite = createAgamSprite([7.2, -0.75, 8.1])
      world0AgamSprite.scale.set(1.95, 4.9, 1)
      group.add(world0AgamSprite)

      const loadAquariumProps = async () => {
        try {
          const [coral, rock, rockFlat, grass, chest] = await Promise.all([
            loadEnvironmentModel(ENV_MODELS.coralReefSet),
            loadEnvironmentModel(ENV_MODELS.rockKenney),
            loadEnvironmentModel(ENV_MODELS.rockFlatKenney),
            loadEnvironmentModel(ENV_MODELS.tallGrass),
            loadEnvironmentModel(ENV_MODELS.chestGold),
          ])

          if (
            worldGroupRef.current !== targetGroup ||
            worldIndexRef.current !== targetWorldIndex
          ) {
            return
          }

          scatterOnFloor(coral, targetGroup, 10, {
            spreadX: 16,
            spreadZ: 16,
            baseY: -2,
            minScale: 0.6,
            maxScale: 1.4,
            yJitter: 0.3,
          })

          scatterOnFloor(rock, targetGroup, 10, {
            spreadX: 14,
            spreadZ: 14,
            baseY: -1.85,
            minScale: 0.8,
            maxScale: 2.0,
            yJitter: 0.15,
          })

          scatterOnFloor(rockFlat, targetGroup, 8, {
            spreadX: 14,
            spreadZ: 14,
            baseY: -1.95,
            minScale: 0.7,
            maxScale: 1.5,
            yJitter: 0.1,
          })

          const grassClones = scatterOnFloor(grass, targetGroup, 14, {
            spreadX: 12,
            spreadZ: 12,
            baseY: -2,
            minScale: 0.8,
            maxScale: 1.6,
            yJitter: 0,
          })
          grassClones.forEach((clone) => {
            animatablesRef.current.push({
              obj: clone,
              type: 'grass',
              baseRot: clone.rotation.z,
              speed: 0.8 + Math.random() * 0.5,
              phase: Math.random() * Math.PI * 2,
            })
          })

          const chestClone = chest.clone()
          chestClone.scale.setScalar(0.8)
          chestClone.position.set(-4, -1.9, 3)
          chestClone.rotation.y = 0.6
          targetGroup.add(chestClone)
        } catch (error) {
          console.error('Failed to load aquarium environment models:', error)
        }
      }
      loadAquariumProps()
    },
    [addInteractive, createAgamSprite],
  )

  const buildWorld1 = useCallback(
    (group) => {
      const scene = sceneRef.current
      scene.background = new THREE.Color('#f8e29a')
      scene.fog = null

      const ambient = new THREE.AmbientLight('#fff5e9', 0.9)
      group.add(ambient)

      const key = new THREE.DirectionalLight('#fff3dc', 1.1)
      key.position.set(2, 8, 6)
      group.add(key)

      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(22, 20),
        new THREE.MeshStandardMaterial({ color: '#f5efe4', roughness: 0.95 }),
      )
      floor.rotation.x = -Math.PI / 2
      floor.position.y = -0.1
      group.add(floor)

      const wallMaterial = new THREE.MeshStandardMaterial({
        color: '#fff8ee',
        roughness: 0.85,
      })
      const backWall = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), wallMaterial)
      backWall.position.set(0, 4, -8)
      group.add(backWall)

      const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), wallMaterial.clone())
      leftWall.position.set(-8, 4, 0)
      leftWall.rotation.y = Math.PI / 2
      group.add(leftWall)

      const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), wallMaterial.clone())
      rightWall.position.set(8, 4, 0)
      rightWall.rotation.y = -Math.PI / 2
      group.add(rightWall)

      const ceiling = new THREE.Mesh(
        new THREE.PlaneGeometry(22, 16),
        new THREE.MeshStandardMaterial({ color: '#fffaf2', roughness: 0.8 }),
      )
      ceiling.position.set(0, 8, -0.5)
      ceiling.rotation.x = Math.PI / 2
      group.add(ceiling)

      const wallByArtist = {
        center: {
          frameRotationY: 0,
          zOffset: 0.08,
          frameDepthOffset: 0.02,
          artistSignPosition: [0, 6.7, -7.9],
          lightPosition: [0, 7.1, -5.8],
          paintingPositions: [
            [-4.2, 3.4, -7.9],
            [0, 3.35, -7.9],
            [4.2, 3.4, -7.9],
          ],
        },
        left: {
          frameRotationY: Math.PI / 2,
          zOffset: 0.08,
          frameDepthOffset: 0.02,
          artistSignPosition: [-7.9, 6.7, 0],
          lightPosition: [-5.6, 7, 0],
          paintingPositions: [
            [-7.9, 3.4, -4.2],
            [-7.9, 3.35, 0],
            [-7.9, 3.4, 4.2],
          ],
        },
        right: {
          frameRotationY: -Math.PI / 2,
          zOffset: -0.08,
          frameDepthOffset: -0.02,
          artistSignPosition: [7.9, 6.7, 0],
          lightPosition: [5.6, 7, 0],
          paintingPositions: [
            [7.9, 3.4, -4.2],
            [7.9, 3.35, 0],
            [7.9, 3.4, 4.2],
          ],
        },
      }

      const loader = new THREE.TextureLoader()
      ARTISTS.forEach((artist) => {
        const wall = wallByArtist[artist.wall]
        if (!wall) return

        const spotLight = new THREE.SpotLight('#fff7d1', 2.3, 22, Math.PI / 6, 0.35, 1)
        spotLight.position.set(...wall.lightPosition)
        spotLight.target.position.set(...wall.artistSignPosition)
        group.add(spotLight)
        group.add(spotLight.target)

        const signTexture = createWallLabelTexture(artist.name, {
          background: '#fff0d6',
          border: '#ec4899',
          foreground: '#6b214f',
        })
        const sign = new THREE.Mesh(
          new THREE.PlaneGeometry(4.6, 1.1),
          new THREE.MeshStandardMaterial({
            map: signTexture,
            color: '#ffffff',
            side: THREE.DoubleSide,
          }),
        )
        sign.position.set(...wall.artistSignPosition)
        sign.rotation.y = wall.frameRotationY
        group.add(sign)

        artist.paintings.forEach((paintingData, i) => {
          const pos = wall.paintingPositions[i]
          if (!pos) return

          const hasImage = Boolean(paintingData.imageUrl)
          const frameWidth = hasImage ? 2.6 : 2.2
          const frameHeight = hasImage ? 2.2 : 1.8
          const frameDepth = 0.14
          const wallNormal = new THREE.Vector3(0, 0, 1).applyAxisAngle(
            new THREE.Vector3(0, 1, 0),
            wall.frameRotationY,
          )
          const frameCenter = new THREE.Vector3(pos[0], pos[1], pos[2]).addScaledVector(
            wallNormal,
            wall.frameDepthOffset,
          )

          const frame = new THREE.Mesh(
            new THREE.BoxGeometry(frameWidth + 0.24, frameHeight + 0.24, frameDepth),
            new THREE.MeshStandardMaterial({ color: '#8b5a2b', roughness: 0.6, metalness: 0.15 }),
          )
          frame.position.copy(frameCenter)
          frame.rotation.y = wall.frameRotationY
          group.add(frame)

          const paintingMaterial = new THREE.MeshStandardMaterial({
            emissive: '#000000',
            emissiveIntensity: 0,
            side: THREE.DoubleSide,
            transparent: true,
          })
          if (hasImage) {
            loader.load(
              paintingData.imageUrl,
              (texture) => {
                texture.colorSpace = THREE.SRGBColorSpace
                texture.needsUpdate = true
                paintingMaterial.map = texture
                paintingMaterial.needsUpdate = true
              },
              undefined,
              (error) => {
                console.error(`Failed to load painting texture ${paintingData.imageUrl}:`, error)
              },
            )
          } else {
            paintingMaterial.map = createWallLabelTexture('בְּקָרוֹב', {
              width: 700,
              height: 500,
              background: '#e8f8ff',
              border: '#38bdf8',
              foreground: '#0f172a',
            })
          }

          const painting = new THREE.Mesh(
            new THREE.PlaneGeometry(frameWidth, frameHeight),
            paintingMaterial,
          )
          const paintingCenter = frameCenter
            .clone()
            .addScaledVector(wallNormal, frameDepth / 2 + Math.abs(wall.zOffset) + 0.01)
          painting.position.copy(paintingCenter)
          painting.rotation.y = wall.frameRotationY
          addInteractive(painting, {
            title: paintingData.title,
            text: hasImage ? `יְצִירָה מֵהַקִּיר שֶׁל ${artist.name}` : `הַקִּיר שֶׁל ${artist.name} יִתְמַלֵּא בְּקָרוֹב בִּיצִירוֹת חֲדָשׁוֹת.`,
            imageUrl: paintingData.imageUrl,
            artistName: artist.name,
            artistBio: artist.bio,
            overlayType: 'painting',
          })
          group.add(painting)
        })
      })

      const centerSculptureBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 1.1, 1.1, 24),
        new THREE.MeshStandardMaterial({ color: '#f7ead8', roughness: 0.85 }),
      )
      centerSculptureBase.position.set(0, 0.5, 1.8)
      group.add(centerSculptureBase)

      const centerSculpture = new THREE.Mesh(
        new THREE.TorusKnotGeometry(0.55, 0.18, 120, 20),
        new THREE.MeshStandardMaterial({ color: '#ec4899', metalness: 0.55, roughness: 0.25 }),
      )
      centerSculpture.position.set(0, 1.9, 1.8)
      group.add(centerSculpture)
      animatablesRef.current.push({ obj: centerSculpture, type: 'rotate', speed: 0.42 })

      for (let i = 0; i < 4; i += 1) {
        const floorLight = new THREE.PointLight('#ffd89b', 0.35, 8)
        floorLight.position.set(-5 + i * 3.4, 0.25, 3.5)
        group.add(floorLight)
      }

      const sideBench = new THREE.Mesh(
        new THREE.BoxGeometry(3.5, 0.22, 0.8),
        new THREE.MeshStandardMaterial({ color: '#d4a853', metalness: 0.4, roughness: 0.45 }),
      )
      sideBench.position.set(-3.8, 0.9, 4.2)
      sideBench.rotation.y = 0.22
      group.add(sideBench)

      const sideBench2 = sideBench.clone()
      sideBench2.position.set(3.8, 0.9, 4.2)
      sideBench2.rotation.y = -0.22
      group.add(sideBench2)

      group.add(createAgamSprite([6.2, -0.45, 5.8]))
    },
    [addInteractive, createAgamSprite],
  )

  const buildWorld2 = useCallback(
    (group) => {
      const scene = sceneRef.current
      scene.background = new THREE.Color('#0d1430')
      scene.fog = new THREE.FogExp2('#0d1430', 0.008)

      const ambient = new THREE.AmbientLight('#dbe8ff', 0.95)
      group.add(ambient)

      const boardKeyLight = new THREE.DirectionalLight('#ffffff', 1.45)
      boardKeyLight.position.set(2.4, 10, 6)
      group.add(boardKeyLight)

      const boardFillLight = new THREE.PointLight('#c7d2fe', 0.9, 24)
      boardFillLight.position.set(-2.5, 5.8, 6)
      group.add(boardFillLight)

      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(0.75, 28, 28),
        new THREE.MeshStandardMaterial({
          color: '#efe6da',
          emissive: '#efe6da',
          emissiveIntensity: 0.18,
        }),
      )
      moon.position.set(5.2, 7.4, -10.6)
      group.add(moon)

      const moonLight = new THREE.PointLight('#f0e6d3', 0.85, 20)
      moonLight.position.copy(moon.position)
      group.add(moonLight)

      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(20, 16),
        new THREE.MeshStandardMaterial({
          color: '#141c3c',
          roughness: 0.98,
          metalness: 0.08,
        }),
      )
      floor.rotation.x = -Math.PI / 2
      // Keep the ground visible but fully below the memory board/card area.
      floor.position.y = -4.9
      group.add(floor)

      const boardPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(15.8, 12),
        new THREE.MeshStandardMaterial({
          color: '#212f63',
          roughness: 0.72,
          metalness: 0.08,
        }),
      )
      boardPlane.position.set(0, 1.55, -0.28)
      group.add(boardPlane)

      const titleTexture = createWallLabelTexture('מִשְׂחַק הַזִּכָּרוֹן שֶׁל אֲגַם', {
        width: 1400,
        height: 400,
        background: '#1c2b5a',
        foreground: '#eff6ff',
        border: '#93c5fd',
      })
      const titlePlane = new THREE.Mesh(
        new THREE.PlaneGeometry(8.4, 1.7),
        new THREE.MeshStandardMaterial({
          map: titleTexture,
          transparent: true,
          emissive: '#111935',
          emissiveIntensity: 0.4,
          side: THREE.DoubleSide,
        }),
      )
      titlePlane.position.set(0, 6.2, -2.2)
      group.add(titlePlane)

      const cardBackTexture = createMemoryCardBackTexture()
      const cardFrameTexture = createMemoryCardFrameTexture()

      const loader = new THREE.TextureLoader()
      const deck = shuffleArray(
        MEMORY_CATEGORIES.flatMap((category) =>
          [0, 1].map((copyIndex) => ({
            cardId: `${category.id}-${copyIndex}`,
            categoryId: category.id,
            title: category.title,
            imageUrl: category.imageUrl,
          })),
        ),
      )

      memoryGameRef.current = {
        cardsById: new Map(),
        firstCardId: null,
        secondCardId: null,
        matchedCardIds: new Set(),
        locked: false,
      }
      setMemoryFeedback('מִצְאוּ אֶת כָּל הַזּוּגוֹת! זוּג שֶׁנִּמְצָא נִשְׁאַר גָּלוּי.')

      const columns = 4
      const spacingX = 3.45
      const spacingY = 3.55
      const startX = -((columns - 1) * spacingX) / 2
      const rows = Math.ceil(deck.length / columns)
      const startY = ((rows - 1) * spacingY) / 2 + 1.5
      const boardZ = -0.08
      const cardWidth = 2.62
      const cardHeight = 3.3

      deck.forEach((card, index) => {
        const row = Math.floor(index / columns)
        const col = index % columns
        const cardGroup = new THREE.Group()
        cardGroup.position.set(startX + col * spacingX, startY - row * spacingY, boardZ)

        const cardShadow = new THREE.Mesh(
          new THREE.PlaneGeometry(cardWidth + 0.32, cardHeight + 0.34),
          new THREE.MeshBasicMaterial({
            color: '#030712',
            transparent: true,
            opacity: 0.3,
            depthWrite: false,
          }),
        )
        cardShadow.position.z = -0.08
        cardShadow.scale.set(1.02, 0.98, 1)

        const cardShell = new THREE.Mesh(
          new THREE.PlaneGeometry(cardWidth + 0.22, cardHeight + 0.24),
          new THREE.MeshStandardMaterial({
            color: '#0f172a',
            roughness: 0.6,
            metalness: 0.18,
            transparent: true,
            opacity: 0.22,
            side: THREE.DoubleSide,
          }),
        )
        cardShell.position.z = -0.02

        const backMaterial = new THREE.MeshStandardMaterial({
          map: cardBackTexture,
          color: '#ffffff',
          transparent: true,
          roughness: 0.55,
          metalness: 0.08,
          emissive: '#000000',
          emissiveIntensity: 0,
          side: THREE.DoubleSide,
        })
        const backFrameMaterial = new THREE.MeshStandardMaterial({
          map: cardFrameTexture,
          transparent: true,
          color: '#ffffff',
          roughness: 0.5,
          metalness: 0.12,
          emissive: '#0f172a',
          emissiveIntensity: 0.15,
          side: THREE.DoubleSide,
        })
        const frontMaterial = new THREE.MeshStandardMaterial({
          color: '#ffffff',
          transparent: true,
          roughness: 0.55,
          metalness: 0.06,
          emissive: '#000000',
          emissiveIntensity: 0,
          side: THREE.DoubleSide,
        })
        const frontFrameMaterial = new THREE.MeshStandardMaterial({
          map: cardFrameTexture,
          transparent: true,
          color: '#ffffff',
          roughness: 0.5,
          metalness: 0.1,
          emissive: '#0f172a',
          emissiveIntensity: 0.15,
          side: THREE.DoubleSide,
        })
        loader.load(
          card.imageUrl,
          (texture) => {
            texture.colorSpace = THREE.SRGBColorSpace
            applyTextureCover(texture, 0.77)
            texture.needsUpdate = true
            frontMaterial.map = texture
            frontMaterial.needsUpdate = true
          },
          undefined,
          (error) => {
            console.error(`Failed to load memory texture ${card.imageUrl}:`, error)
          },
        )

        const backPlane = new THREE.Mesh(new THREE.PlaneGeometry(cardWidth, cardHeight), backMaterial)
        backPlane.position.z = 0.035
        backPlane.userData.hoverMesh = backPlane

        const backFrame = new THREE.Mesh(
          new THREE.PlaneGeometry(cardWidth + 0.12, cardHeight + 0.14),
          backFrameMaterial,
        )
        backFrame.position.z = 0.04

        const frontPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(cardWidth - 0.24, cardHeight - 0.22),
          frontMaterial,
        )
        frontPlane.rotation.y = Math.PI
        frontPlane.position.z = -0.03
        frontPlane.visible = false
        frontPlane.userData.hoverMesh = frontPlane

        const frontFrame = new THREE.Mesh(
          new THREE.PlaneGeometry(cardWidth + 0.12, cardHeight + 0.14),
          frontFrameMaterial,
        )
        frontFrame.rotation.y = Math.PI
        frontFrame.position.z = -0.04
        frontFrame.visible = false

        cardGroup.add(cardShadow, cardShell, backPlane, backFrame, frontPlane, frontFrame)
        group.add(cardGroup)

        memoryGameRef.current.cardsById.set(card.cardId, {
          ...card,
          isRevealed: false,
          isMatched: false,
          mesh: cardGroup,
          frontPlane,
          frontFrame,
          backPlane,
          backFrame,
        })

        animatablesRef.current.push({
          type: 'memoryCardFlip',
          mesh: cardGroup,
          frontPlane,
          frontFrame,
          backPlane,
          backFrame,
          targetRotationY: 0,
          speed: 10,
        })

        const interactionContent = {
          overlayType: 'memory-card',
          title: card.title,
        }
        addInteractive(backPlane, interactionContent, {
          interactionType: 'memory-card',
          cardId: card.cardId,
        })
        addInteractive(frontPlane, interactionContent, {
          interactionType: 'memory-card',
          cardId: card.cardId,
        })
      })

      const dreamAgam = createAgamSprite([8.3, 0.5, 2.8])
      dreamAgam.scale.set(2.175, 5.475, 1.5)
      if (dreamAgam.material) {
        dreamAgam.material.opacity = 0.72
      }
      group.add(dreamAgam)
    },
    [addInteractive, createAgamSprite],
  )

  const buildWorld = useCallback(
    (index) => {
      const scene = sceneRef.current
      if (!scene) return

      if (worldGroupRef.current) {
        scene.remove(worldGroupRef.current)
        disposeObject(worldGroupRef.current)
        worldGroupRef.current = null
      }

      interactiveObjectsRef.current = []
      animatablesRef.current = []
      mixersRef.current.forEach((mixer) => mixer.stopAllAction())
      mixersRef.current = []
      agamSpriteRef.current = null
      hoveredRef.current = null
      if (memoryResolveTimeoutRef.current) {
        clearTimeout(memoryResolveTimeoutRef.current)
        memoryResolveTimeoutRef.current = null
      }
      memoryGameRef.current = {
        cardsById: new Map(),
        firstCardId: null,
        secondCardId: null,
        matchedCardIds: new Set(),
        locked: false,
      }
      setMemoryFeedback('')

      const group = new THREE.Group()
      worldGroupRef.current = group
      worldIndexRef.current = index
      scene.add(group)

      if (index === 0) buildWorld0(group)
      else if (index === 1) buildWorld2(group)
      else buildWorld1(group)

      const controls = controlsRef.current
      if (controls) {
        if (index === 1) {
          controls.enablePan = false
          controls.minDistance = 12
          controls.maxDistance = 19
          controls.minPolarAngle = 0.95
          controls.maxPolarAngle = 1.48
          controls.minAzimuthAngle = -0.52
          controls.maxAzimuthAngle = 0.52
        } else {
          controls.enablePan = true
          controls.minDistance = 7
          controls.maxDistance = 40
          controls.minPolarAngle = 0.2
          controls.maxPolarAngle = Math.PI / 2 - 0.02
          controls.minAzimuthAngle = -Infinity
          controls.maxAzimuthAngle = Infinity
        }
      }

      const cam = getWorldCamera(index)
      cameraRef.current.position.set(...cam.position)
      controls.target.set(...cam.target)
      controls.update()
    },
    [buildWorld0, buildWorld1, buildWorld2],
  )

  const resetCamera = useCallback(() => {
    const cam = getWorldCamera(worldIndex)
    cameraRef.current.position.set(...cam.position)
    controlsRef.current.target.set(...cam.target)
    controlsRef.current.update()
  }, [worldIndex])

  const handleFullscreen = useCallback(() => {
    const el = containerRef.current?.parentElement
    if (!el) return
    if (!document.fullscreenElement) {
      el.requestFullscreen?.()
    } else {
      document.exitFullscreen?.()
    }
  }, [])

  const handleNextWorld = useCallback(() => {
    if (worldIndex >= 2) {
      setGameState('finished')
      return
    }
    const next = worldIndex + 1
    setWorldIndex(next)
    worldIndexRef.current = next
    buildWorld(next)
    setShowWorldBanner(true)
    setTimeout(() => setShowWorldBanner(false), 3500)
  }, [worldIndex, buildWorld])

  const handleStart = useCallback(() => {
    setGameState('playing')
    setWorldIndex(0)
    worldIndexRef.current = 0
    buildWorld(0)
    setShowWorldBanner(true)
    setTimeout(() => setShowWorldBanner(false), 3500)
  }, [buildWorld])

  const handlePlayAgain = useCallback(() => {
    setGameState('opening')
    setWorldIndex(0)
    worldIndexRef.current = 0
    setSelectedObject(null)
    setMemoryFeedback('')
    if (memoryResolveTimeoutRef.current) {
      clearTimeout(memoryResolveTimeoutRef.current)
      memoryResolveTimeoutRef.current = null
    }
    if (worldGroupRef.current) {
      sceneRef.current?.remove(worldGroupRef.current)
      disposeObject(worldGroupRef.current)
      worldGroupRef.current = null
    }
  }, [])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const scene = new THREE.Scene()
    sceneRef.current = scene

    const camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      100,
    )
    cameraRef.current = camera

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0x000000, 0)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.1
    container.appendChild(renderer.domElement)
    rendererRef.current = renderer

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.rotateSpeed = 0.9
    controls.zoomSpeed = 1.05
    controls.panSpeed = 1.25
    controls.screenSpacePanning = true
    controls.mouseButtons = {
      LEFT: THREE.MOUSE.ROTATE,
      MIDDLE: THREE.MOUSE.PAN,
      RIGHT: THREE.MOUSE.PAN,
    }
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    }
    controlsRef.current = controls

    const ambient = new THREE.AmbientLight('#ffffff', 0.6)
    scene.add(ambient)
    const directional = new THREE.DirectionalLight('#ffffff', 1)
    directional.position.set(5, 10, 5)
    scene.add(directional)

    const onMouseMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect()
      mouseRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      mouseRef.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1

      raycasterRef.current.setFromCamera(mouseRef.current, camera)
      const hits = raycasterRef.current.intersectObjects(
        interactiveObjectsRef.current,
        true,
      )

      if (hoveredRef.current) {
        const hoverMesh = hoveredRef.current.userData?.hoverMesh ?? hoveredRef.current
        const mat = hoverMesh.material
        if (mat && mat.emissive) {
          mat.emissive.set('#000000')
          mat.emissiveIntensity = 0
        }
        if (hoveredRef.current.userData?.glow?.material) {
          hoveredRef.current.userData.glow.material.opacity = 0.26
        }
        const hoveredGlowAnim = animatablesRef.current.find(
          (item) => item.type === 'fishGlow' && item.sprite === hoveredRef.current.userData?.glow,
        )
        if (hoveredGlowAnim) hoveredGlowAnim.isHovered = false
        hoveredRef.current = null
        renderer.domElement.style.cursor = 'default'
      }

      if (hits.length > 0) {
        let obj = hits[0].object
        while (obj && !obj.userData?.interactive) obj = obj.parent
        if (obj?.userData?.interactive) {
          hoveredRef.current = obj
          const hoverMesh = obj.userData?.hoverMesh ?? obj
          const mat = hoverMesh.material
          if (mat && mat.emissive) {
            mat.emissive.set('#4488ff')
            mat.emissiveIntensity = 0.4
          }
          if (obj.userData?.glow?.material) {
            obj.userData.glow.material.opacity = 0.5
          }
          const glowAnim = animatablesRef.current.find(
            (item) => item.type === 'fishGlow' && item.sprite === obj.userData?.glow,
          )
          if (glowAnim) glowAnim.isHovered = true
          renderer.domElement.style.cursor = 'pointer'
        }
      }
    }

    const onClick = () => {
      const setCardRevealed = (cardId, revealed) => {
        const card = memoryGameRef.current.cardsById.get(cardId)
        if (!card) return
        card.isRevealed = revealed
        const cardAnim = animatablesRef.current.find(
          (item) => item.type === 'memoryCardFlip' && item.mesh === card.mesh,
        )
        if (cardAnim) {
          cardAnim.targetRotationY = revealed ? Math.PI : 0
        } else {
          card.mesh.rotation.y = revealed ? Math.PI : 0
          card.frontPlane.visible = revealed
          if (card.frontFrame) card.frontFrame.visible = revealed
          card.backPlane.visible = !revealed
          if (card.backFrame) card.backFrame.visible = !revealed
        }
      }

      raycasterRef.current.setFromCamera(mouseRef.current, camera)
      const hits = raycasterRef.current.intersectObjects(
        interactiveObjectsRef.current,
        true,
      )
      if (hits.length > 0) {
        let obj = hits[0].object
        while (obj && !obj.userData?.interactive) obj = obj.parent
        if (obj?.userData?.interactionType === 'memory-card') {
          if (worldIndexRef.current !== 1) return
          const memoryState = memoryGameRef.current
          const cardId = obj.userData.cardId
          const card = memoryState.cardsById.get(cardId)
          if (!card || memoryState.locked || card.isMatched || card.isRevealed) return

          setCardRevealed(cardId, true)

          if (!memoryState.firstCardId) {
            memoryState.firstCardId = cardId
            return
          }

          memoryState.secondCardId = cardId
          memoryState.locked = true

          const firstCard = memoryState.cardsById.get(memoryState.firstCardId)
          const secondCard = memoryState.cardsById.get(memoryState.secondCardId)
          const isMatch = firstCard && secondCard && firstCard.categoryId === secondCard.categoryId

          if (isMatch) {
            firstCard.isMatched = true
            secondCard.isMatched = true
            setCardRevealed(firstCard.cardId, true)
            setCardRevealed(secondCard.cardId, true)
            memoryState.matchedCardIds.add(firstCard.cardId)
            memoryState.matchedCardIds.add(secondCard.cardId)
            const matchOverlay = buildMemoryMatchOverlay(firstCard.categoryId)
            if (matchOverlay) {
              setSelectedObject(matchOverlay)
            }
            memoryState.firstCardId = null
            memoryState.secondCardId = null
            memoryState.locked = false

            const matchedPairs = memoryState.matchedCardIds.size / 2
            if (matchedPairs >= MEMORY_CATEGORIES.length) {
              setMemoryFeedback('אַלּוּפִים! מְצָאתֶם אֶת כָּל הַזּוּגוֹת!')
            } else {
              setMemoryFeedback(`כָּל הַכָּבוֹד! נִמְצְאוּ ${matchedPairs} מִתּוֹךְ ${MEMORY_CATEGORIES.length} זוּגוֹת`)
            }
            return
          }

          setMemoryFeedback('נִסִּיתֶם כִּמְעַט! עוֹד נִסָּיוֹן.')
          memoryResolveTimeoutRef.current = window.setTimeout(() => {
            setCardRevealed(memoryState.firstCardId, false)
            setCardRevealed(memoryState.secondCardId, false)
            memoryState.firstCardId = null
            memoryState.secondCardId = null
            memoryState.locked = false
          }, 850)
          return
        }

        if (obj?.userData?.content) {
          setSelectedObject(obj.userData.content)
        }
      }
    }

    renderer.domElement.addEventListener('mousemove', onMouseMove)
    renderer.domElement.addEventListener('click', onClick)

    const onResize = () => {
      const w = container.clientWidth
      const h = container.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate)
      const delta = clockRef.current.getDelta()
      const elapsed = clockRef.current.elapsedTime

      controls.update()

      animatablesRef.current.forEach((item) => {
        if (item.type === 'fish') {
          item.obj.position.y =
            item.baseY + Math.sin(elapsed * item.speed + item.phase) * 0.3
        } else if (item.type === 'instancedBubbles') {
          const matrix = new THREE.Matrix4()
          const position = new THREE.Vector3()
          const quaternion = new THREE.Quaternion()
          const scale = new THREE.Vector3(1, 1, 1)
          item.data.forEach((bubble, index) => {
            bubble.y += bubble.speed * 0.02
            if (bubble.y > 6) bubble.y = bubble.startY
            const wobbleX = Math.sin(elapsed * 2 + bubble.wobblePhase) * 0.06
            const wobbleZ = Math.cos(elapsed * 1.5 + bubble.wobblePhase) * 0.06
            position.set(bubble.x + wobbleX, bubble.y, bubble.z + wobbleZ)
            scale.setScalar(bubble.size)
            matrix.compose(position, quaternion, scale)
            item.mesh.setMatrixAt(index, matrix)
          })
          item.mesh.instanceMatrix.needsUpdate = true
        } else if (item.type === 'grass') {
          item.obj.rotation.z =
            item.baseRot + Math.sin(elapsed * item.speed + item.phase) * 0.08
        } else if (item.type === 'caustic') {
          item.light.intensity =
            item.baseIntensity + Math.sin(elapsed * 1.5 + item.phase) * 0.3
        } else if (item.type === 'rotate') {
          item.obj.rotation.x += item.speed * 0.01
          item.obj.rotation.y += item.speed * 0.015
        } else if (item.type === 'cloud') {
          item.obj.position.x = item.baseX + Math.sin(elapsed * item.speed) * 0.5
        } else if (item.type === 'memoryCardFlip') {
          const diff = item.targetRotationY - item.mesh.rotation.y
          if (Math.abs(diff) > 0.001) {
            const easing = 1 - Math.exp(-item.speed * delta)
            item.mesh.rotation.y += diff * easing
          } else {
            item.mesh.rotation.y = item.targetRotationY
          }
          const showFront = Math.cos(item.mesh.rotation.y) < 0
          item.frontPlane.visible = showFront
          if (item.frontFrame) item.frontFrame.visible = showFront
          item.backPlane.visible = !showFront
          if (item.backFrame) item.backFrame.visible = !showFront
        } else if (item.type === 'fishGlow' && item.sprite?.material) {
          const hoverBoost = item.isHovered ? 0.26 : 0
          const pulse = Math.sin(elapsed * 2.2 + item.phase) * item.pulseAmp
          item.sprite.material.opacity = item.baseOpacity + hoverBoost + pulse
          const baseScale = item.isHovered ? 3.15 : 2.7
          const pulseScale = 1 + Math.sin(elapsed * 1.9 + item.phase) * 0.05
          item.sprite.scale.setScalar(baseScale * pulseScale)
        }
      })

      mixersRef.current.forEach((m) => m.update(delta))

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(animationIdRef.current)
      if (memoryResolveTimeoutRef.current) {
        clearTimeout(memoryResolveTimeoutRef.current)
      }
      renderer.domElement.removeEventListener('mousemove', onMouseMove)
      renderer.domElement.removeEventListener('click', onClick)
      window.removeEventListener('resize', onResize)
      if (worldGroupRef.current) {
        scene.remove(worldGroupRef.current)
        disposeObject(worldGroupRef.current)
      }
      renderer.dispose()
      container.removeChild(renderer.domElement)
    }
  }, [buildMemoryMatchOverlay])

  return (
    <div className="relative h-full w-full bg-black">
      <div ref={containerRef} className="absolute inset-0" />

      {gameState === 'opening' && <OpeningScreen onStart={handleStart} />}

      {gameState === 'playing' && (
        <>
          <HUD
            worldIndex={worldIndex}
            isDreamRoom={worldIndex === 1}
            onResetCamera={resetCamera}
            onFullscreen={handleFullscreen}
            onNextWorld={handleNextWorld}
            isLastWorld={worldIndex >= 2}
          />
          <WorldOverlay worldIndex={worldIndex} visible={showWorldBanner} />
          {worldIndex === 1 && memoryFeedback ? (
            <div className="pointer-events-none absolute top-20 left-1/2 z-30 -translate-x-1/2 px-4">
              <div className="rounded-full border border-white/35 bg-[#151238]/85 px-5 py-2 text-center text-base font-bold text-white shadow-lg backdrop-blur-sm">
                {memoryFeedback}
              </div>
            </div>
          ) : null}
        </>
      )}

      {gameState === 'finished' && (
        <div className="kid-sky absolute inset-0 z-50 flex items-center justify-center overflow-hidden p-4">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            {FINISH_BUBBLES.map((b, i) => (
              <span
                key={i}
                className="animate-bubble absolute rounded-full bg-white/40"
                style={{
                  width: `${b.size}px`,
                  height: `${b.size}px`,
                  left: `${b.left}%`,
                  bottom: '-40px',
                  animationDuration: `${b.duration}s`,
                  animationDelay: `${b.delay}s`,
                }}
              />
            ))}
          </div>

          <div className="clay-card animate-pop-in relative z-10 mx-4 w-full max-w-lg px-8 py-10 text-center">
            <div
              className="animate-wiggle mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-[28px]"
              style={{ background: 'linear-gradient(160deg, #fcd34d 0%, #f59e0b 100%)' }}
              aria-hidden="true"
            >
              <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0V4Z" />
                <path d="M17 5h2.5a1.5 1.5 0 0 1 0 5H17M7 5H4.5a1.5 1.5 0 0 0 0 5H7" />
              </svg>
            </div>
            <h2 className="font-display text-4xl font-bold text-secondary-dark sm:text-5xl">
              כָּל הַכָּבוֹד!
            </h2>
            <p className="mx-auto mt-4 max-w-md text-xl font-medium leading-relaxed text-ink-soft sm:text-2xl">
              גִּלִּיתֶם אֶת כָּל שְׁלוֹשֶׁת הָעוֹלָמוֹת שֶׁל אֲגַם. הֱיִיתֶם אַלּוּפִים — מְקַוִּים שֶׁנֶּהֱנֵיתֶם!
            </p>
            <button
              onClick={handlePlayAgain}
              className="btn-pop btn-grass mt-8 px-12 py-5 text-2xl sm:text-3xl"
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 2.6-6.4" />
                <path d="M3 4v4h4" />
              </svg>
              שַׂחֲקוּ שׁוּב
            </button>
          </div>
        </div>
      )}

      <InfoOverlay
        content={selectedObject}
        onClose={() => setSelectedObject(null)}
      />
    </div>
  )
}
