import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import tw from '@tailwindcss/vite'
import {VitePWA} from 'vite-plugin-pwa'
export default defineConfig({base:'./',plugins:[react(),tw(),VitePWA({registerType:'autoUpdate',includeAssets:['icon.png'],
manifest:{name:'Lift Log',short_name:'Lift Log',display:'standalone',background_color:'#171a1f',theme_color:'#171a1f',start_url:'./',scope:'./',icons:[{src:'icon.png',sizes:'512x512',type:'image/png'}]}})]})
