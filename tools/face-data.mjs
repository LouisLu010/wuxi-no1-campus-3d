// Binary contract shared by tools/light.cpp and the CI stale-atlas check.
export function faceBuffer(chunk) {
  const {pos,no,light,color,count}=chunk
  const data=new Float32Array(count*20)
  for(let i=0;i<count;i++){
    const k=i*20,j=i*12,l=i*8
    data.set(pos.subarray(j,j+12),k)
    for(let a=0;a<3;a++)data[k+12+a]=no[j+a]/127
    data[k+15]=color[i*16+3]
    data[k+16]=light[l]
    data[k+17]=light[l+1]
    const flip=light[l+2]===light[l]&&light[l+3]!==light[l+1]
    data[k+18]=(light[l+4]-light[l])*(flip?-1:1)
    data[k+19]=light[l+5]-light[l+1]
  }
  if(!data.every(Number.isFinite))throw Error('Malformed geometry '+chunk.name)
  return data
}
