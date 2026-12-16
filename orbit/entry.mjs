import {apply,initial,preference} from './theme.mjs'
const params=new URLSearchParams(location.search)
const sky=params.get('sky')
if(sky==='compare'){
  const {compare}=await import('./compare.mjs')
  compare(initial(params.get('from'),preference()))
}else{
  apply(initial(sky))
  await import('./main.mjs')
}
