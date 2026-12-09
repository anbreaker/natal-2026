const SCENE_DIR = 'assets/images/scene';

/** Landscape screens get the wide photo pair; everything else gets the portrait one. */
export const SCENE_LANDSCAPE_QUERY = '(orientation: landscape)';

export interface ScenePhoto {
  landscapeAvif: string;
  landscapeWebp: string;
  portraitAvif: string;
  portraitWebp: string;
}

export interface SceneLayer {
  className: string;
  photo: ScenePhoto;
}

const scenePhoto = (name: string): ScenePhoto => ({
  landscapeAvif: `${SCENE_DIR}/living-room-landscape-${name}.avif`,
  landscapeWebp: `${SCENE_DIR}/living-room-landscape-${name}.webp`,
  portraitAvif: `${SCENE_DIR}/living-room-portrait-${name}.avif`,
  portraitWebp: `${SCENE_DIR}/living-room-portrait-${name}.webp`,
});

const ROOM_LIGHTS_OFF = scenePhoto('lights-off');
const ROOM_LIGHTS_ON = scenePhoto('lights-on');

/** Bottom to top: the dark room, the lit room revealed by a mask, and a glow of the lit room. */
export const SCENE_LAYERS: readonly SceneLayer[] = [
  { className: 'christmas-scene__layer--off', photo: ROOM_LIGHTS_OFF },
  { className: 'christmas-scene__layer--lights', photo: ROOM_LIGHTS_ON },
  { className: 'christmas-scene__layer--bloom', photo: ROOM_LIGHTS_ON },
];

/** Greeting backdrop: bokeh kept to the edges so the centred message reads on a calm, dark middle. */
export const BOKEH_PHOTO: ScenePhoto = {
  landscapeAvif: `${SCENE_DIR}/greeting-bokeh-landscape.avif`,
  landscapeWebp: `${SCENE_DIR}/greeting-bokeh-landscape.webp`,
  portraitAvif: `${SCENE_DIR}/greeting-bokeh-portrait.avif`,
  portraitWebp: `${SCENE_DIR}/greeting-bokeh-portrait.webp`,
};

/**
 * Time before the greeting opens: right as the star flash ends (--scene-flash-delay + duration),
 * so the page never changes mid-flash. Keep it in step with those tokens.
 */
export const SCENE_LIGHT_UP_MS = 3600;
