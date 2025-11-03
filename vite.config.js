//vite.config.js
import{resolve} from'path'
import{defineConfig} from'vite'
exportdefaultdefineConfig ({  
    build:{  
        rollupOptions:{  
            input:{  
                main:resolve(__dirname,'index.html'), 
            }, 
        },  
    },  
})