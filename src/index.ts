import config from '../config.json' with { type: 'json' };
import { OUTPUT_FILENAME_PATH } from './constants.js';
import { createIframe, type LatLng } from './iframe.js';
import { writeOutput } from './utils.js';

console.log(config);

function run() {
  const markers = (config.markers ?? []).map((marker) => ({
    position: marker.position as LatLng,
    message: marker.message,
  }));

  writeOutput(createIframe({ markers }));
  console.log(`\nGENERATED! Iframe is in the folder: "${OUTPUT_FILENAME_PATH}"`);
}

run();
