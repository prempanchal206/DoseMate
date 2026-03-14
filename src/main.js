import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import 'emoji-picker-element'
import '@/assets/main.css'

// FontAwesome
import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'

import { faUser, faPenToSquare, faArrowLeftLong } from '@fortawesome/free-solid-svg-icons'
import { faTrashCan } from '@fortawesome/free-regular-svg-icons'

library.add(faUser, faPenToSquare, faTrashCan, faArrowLeftLong)

const app = createApp(App)

app.component('font-awesome-icon', FontAwesomeIcon)

app.use(router)
app.mount('#app')