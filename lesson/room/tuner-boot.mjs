// Route desk shortcuts before subject listeners. The frame never replays the activity.
import './boundary.mjs'
import '../week-two/src/sing.js'
import { mount } from './frame.mjs'
import { design } from './routes.mjs'
mount('tuner', design['tuner'])
