export const media=name=>import.meta.env.BASE_URL+name+'?v='+import.meta.env.VITE_CAMPUS_MEDIA
export const poster=(index,vertical=false)=>media('views/'+(vertical?'p':'')+index+'.webp')
