window.__ModuleLoader__.load({
  id: 'dsh-pocket-tree',
  factory(require) {
    const {createElement: h, Fragment, useRef, useState, useLayoutEffect, useEffect} = require('react')
    const key = 'dsh-pocket-tree.v1'
    const panel = 'pocket-tree'
    const fontKey = 'dsh-pocket-tree.font-size'
    function useFontSize(root){
      const [size,setSize]=useState(()=>{
        try {
          const saved=Number(localStorage.getItem(fontKey))
          if(Number.isInteger(saved)&&saved>=12&&saved<=32)return saved
        } catch {}
        return 16
      })
      useEffect(()=>{
        const panelEl=root.current
        function zoom(e){
          if(!e.ctrlKey||!e.deltaY)return
          e.preventDefault()
          e.stopPropagation()
          setSize(current=>Math.max(12,Math.min(32,current-Math.sign(e.deltaY))))
        }
        panelEl.addEventListener('wheel',zoom,{passive:false})
        return ()=>panelEl.removeEventListener('wheel',zoom)
      },[root])
      useEffect(()=>{
        try {localStorage.setItem(fontKey,String(size))} catch {}
      },[size])
      return size
    }
    const css = `
      .pocket-tree {display:flex;flex-direction:column;box-sizing:border-box;flex:1;min-height:0;height:100%;min-width:0;width:100%;padding:12px clamp(12px,3vw,44px);line-height:1.45;font-family:inherit;color:var(--dsw-alias-label-primary,inherit);--soft:color-mix(in srgb,currentColor 6%,transparent);--blue:var(--dsw-alias-state-business-primary,#477aff)}
      .pocket-tree button {display:flex;align-items:center;justify-content:center;flex:none;height:22px;width:20px;border:0;padding:0;margin:0;background:none;border-radius:5px;color:inherit;cursor:pointer;font:inherit}
      .pocket-tree button:hover {background:var(--soft)}
      .pocket-tree header,.pt-row {display:flex;align-items:center;border-radius:5px;position:relative}
      .pocket-tree header {padding:8px 5px 12px;gap:8px;font-size:1.125em;font-weight:500}
      .pocket-tree header button {margin-left:auto;width:28px;height:28px}
      .pt-scroll {overflow:auto;min-height:0;flex:1;overscroll-behavior:contain;padding-bottom:24px}
      .pt-group {margin-left:14px;border-left:1px solid var(--dsw-alias-border-l3,var(--soft));padding-left:17px}
      .pt-row {min-width:145px;padding:4px 3px;align-items:flex-start}
      .pt-row:hover,.pt-row:focus-within {background:var(--soft)}
      .pt-row:focus-within:before {content:'';position:absolute;left:0;top:4px;bottom:4px;width:2px;border-radius:2px;background:var(--blue)}
      .pt-row textarea {display:block;flex:1;min-width:0;box-sizing:border-box;resize:none;border:0;outline:none;box-shadow:none;color:inherit;background:transparent;font:inherit;line-height:1.45;padding:1px 2px;margin:0;overflow:hidden;field-sizing:content;min-height:22px;user-select:text}
      .pt-row textarea::placeholder {color:var(--dsw-alias-label-caption,#999)}
      .pt-row.done textarea:not(:focus) {text-decoration:line-through}
      .pt-dot:after {content:'';width:6px;height:6px;box-sizing:border-box;background:var(--blue);border-radius:50%}
      .done .pt-dot:after {background:#24c46b}
      .pocket-tree .pt-grip {cursor:grab;color:var(--dsw-alias-label-caption,#9298a0)}
      .pt-row:not(:hover):not(:focus-within) .pt-action {visibility:hidden}
      .pt-row .pt-remove:hover,.pocket-tree [role=alert] {color:var(--dsw-alias-state-danger,#de5353)}
      .pt-row.before {box-shadow:inset 0 2px var(--blue)}
      .pt-row.after {box-shadow:inset 0 -2px var(--blue)}
      .pt-row.inside {background:color-mix(in srgb,var(--blue) 13%,transparent)}
      .pt-row button {height:calc(1.45em + 2px)}
      .pocket-tree .pt-empty {width:100%;min-height:32px;height:auto;font-size:1em;gap:6px;color:var(--dsw-alias-label-secondary,#80848b)}
      @media(hover:none){.pt-row .pt-action{visibility:visible!important}}
    `
    const paths = {
      plus:'M3 8h10M8 3v10', down:'M4 6l4 4 4-4', right:'M6 4l4 4-4 4',
      leaf:'M6 5h7v6H6z M3 8h.1', trash:'M2.5 4h11M6 2h4M4 4l.6 10h6.8L12 4M7 7v4M9 7v4',
      tree:'M2 3h4v4H2zM4 7v5h5M9 10h5v4H9zM9 3h5'
    }
    function icon(name) {
      return h('svg',{width:14,height:14,viewBox:'0 0 16 16',fill:'none',stroke:'currentColor',strokeWidth:1.4,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:paths[name]}))
    }
    function button(title,glyph,onClick,extra={}) {
      return h('button',{type:'button',title,'aria-label':title,onClick,...extra},glyph && icon(glyph))
    }
    function find(list,id) {
      for (const [index,node] of list.entries()) {
        if (node.id===id) return {list,index,node}
        const hit=find(node.children,id)
        if (hit) return hit
      }
    }
    function read() {
      try {
        const raw=localStorage.getItem(key)
        const data=raw===null ? {open:true,roots:[]} : JSON.parse(raw)
        const valid=list=>Array.isArray(list)&&list.every(n=>typeof n.id==='string'&&typeof n.text==='string'&&valid(n.children))
        if (valid(data.roots)) return data
      } catch {}
      return null
    }
    function Editor({node,edit}) {
      const ref=useRef(null)
      useLayoutEffect(()=>{
        if (CSS.supports('field-sizing','content')) return
        const el=ref.current
        const resize=()=>{el.style.height='auto';el.style.height=el.scrollHeight+'px'}
        resize()
        const obs=new ResizeObserver(resize)
        obs.observe(el); return ()=>obs.disconnect()
      },[node.text])
      return h('textarea',{ref,rows:1,value:node.text,placeholder:'输入任务…','aria-label':'任务内容',onChange:e=>edit(node.id,e.target.value)})
    }
    function Tree() {
      const [data,setData]=useState(read)
      const [error,setError]=useState(false)
      const [drop,setDrop]=useState(null)
      const drag=useRef(null), focus=useRef(null), root=useRef(null)
      useEffect(()=>{
        function refresh(e){if(e.key===key&&!error)setData(read())}
        window.addEventListener('storage',refresh)
        return ()=>window.removeEventListener('storage',refresh)
      },[error])
      useLayoutEffect(()=>{
        if (!focus.current) return
        const input=root.current.querySelector(`[data-node="${focus.current}"] textarea`)||root.current.querySelector('.pt-empty')
        input?.focus()
        input?.setSelectionRange?.(input.value.length,input.value.length)
        input?.scrollIntoView({block:'nearest'});focus.current=null
      },[data])
      const fontSize=useFontSize(root)
      if (!data) return h('div',{ref:root,className:'pocket-tree',role:'alert'},'无法读取本地任务树，未覆盖原数据。')
      function change(fn) {
        const next=structuredClone(data)
        fn(next)
        setData(next)
        try {localStorage.setItem(key,JSON.stringify(next));setError(false)} catch {setError(true)}
      }
      function add(id,child=false) {
        change(d=>{
          const n={id:crypto.randomUUID(),text:'',children:[]}
          d.open=true
          if (!id) d.roots.push(n)
          else {
            const {node,list,index}=find(d.roots,id)
            if (child) {node.fold=false;node.children.push(n)}
            else list.splice(index+1,0,n)
          }
          focus.current=n.id
        })
      }
      function edit(id,text){change(d=>{find(d.roots,id).node.text=text})}
      function toggle(id,flag){change(d=>{const n=find(d.roots,id).node;n[flag]=!n[flag]})}
      function remove(n){
        if ((n.text||n.children.length)&&!window.confirm(`删除「${n.text.slice(0,36)||'空白任务'}」${n.children.length?'及全部子项':''}？`)) return
        change(d=>{const {list,index}=find(d.roots,n.id);list.splice(index,1)})
      }
      function cancelBlank(e){
        if(e.button!==0||e.target.closest('.pt-row,button,[role=alert]'))return
        const active=e.currentTarget.ownerDocument.activeElement
        if(!e.currentTarget.contains(active)||active.tagName!=='TEXTAREA'||active.value.trim())return
        const id=active.closest('[data-node]').dataset.node
        const {node}=find(data.roots,id)
        if(!node.children.length&&!node.text.trim()){
          change(d=>{
            const {list,index}=find(d.roots,id)
            list.splice(index,1)
          })
        }
      }
      function keyDown(e){
        if(e.shiftKey||e.metaKey||e.nativeEvent.isComposing||e.nativeEvent.keyCode===229)return
        const id=e.target.closest('[data-node]')?.dataset.node
        const editor=e.target.tagName==='TEXTAREA'
        if(e.key==='Backspace'&&editor&&!e.ctrlKey&&!e.altKey&&!e.target.value.trim()){
          e.preventDefault();e.stopPropagation()
          if(e.repeat)return
          const inputs=Array.from(root.current.querySelectorAll('.pt-row textarea'))
          const previous=inputs[inputs.indexOf(e.target)-1]
          change(d=>{
            const {list,index,node}=find(d.roots,id)
            list.splice(index,1,...node.children)
            focus.current=previous?.closest('[data-node]').dataset.node||d.roots[0]?.id||'empty'
          })
          return
        }
        if(e.key!=='Enter'||(e.ctrlKey&&e.altKey)||(!e.ctrlKey&&!e.altKey&&!editor)||(e.altKey&&!id))return
        e.preventDefault();e.stopPropagation()
        if(!e.repeat)add(e.ctrlKey?null:id,!e.ctrlKey&&!e.altKey)
      }
      function end(){drag.current=null;setDrop(null)}
      function place(e,n,commit){
        const from=drag.current
        if(!from)return
        e.preventDefault()
        if(from.id===n.id||find(from.children,n.id)){setDrop(null);return}
        const rect=e.currentTarget.getBoundingClientRect(),y=(e.clientY-rect.top)/rect.height
        const zone=y<.27?'before':y>.73?'after':'inside'
        if(!commit){e.dataTransfer.dropEffect='move';setDrop({id:n.id,zone});return}
        change(d=>{
          const src=find(d.roots,from.id)
          if(!src||find(src.node.children,n.id))return
          src.list.splice(src.index,1)
          const dest=find(d.roots,n.id)
          if(zone==='inside'){dest.node.children.push(src.node);dest.node.fold=false}
          else dest.list.splice(dest.index+Number(zone==='after'),0,src.node)
        });end()
      }
      function row(n){
        const kids=n.children.length>0, arrow=kids?(n.fold?'right':'down'):'leaf'
        return h(Fragment,{key:n.id},
          h('div',{'data-node':n.id,className:`pt-row ${n.done?'done':''} ${drop?.id===n.id?drop.zone:''}`,
            onDragOver:e=>place(e,n,false),onDrop:e=>place(e,n,true),onDragLeave:e=>{if(!e.currentTarget.contains(e.relatedTarget))setDrop(null)}},
            button(n.done?'标为未完成':'标为完成',null,()=>toggle(n.id,'done'),{className:'pt-dot','aria-pressed':!!n.done}),
            button((kids?(n.fold?'展开':'折叠')+' · ':'')+'拖动移动子树',arrow,kids?()=>toggle(n.id,'fold'):undefined,{
              className:'pt-grip',draggable:true,'aria-expanded':kids?!n.fold:undefined,
              onDragStart:e=>{drag.current=n;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('application/x-pocket-tree',n.id)},onDragEnd:end}),
            h(Editor,{node:n,edit}),
            button('添加子项','plus',()=>add(n.id,true),{className:'pt-action'}),
            button('删除','trash',()=>remove(n),{className:'pt-action pt-remove'})),
          kids&&!n.fold&&h('div',{className:'pt-group'},n.children.map(row)))
      }
      return h('section',{ref:root,style:{fontSize},className:'pocket-tree',onMouseDown:cancelBlank,onKeyDown:keyDown,'aria-label':'任务树'},
        h('header',null,icon('tree'),'任务树',button('新建顶层任务 · Ctrl+Enter','plus',()=>add())),
        error&&h('div',{role:'alert'},'本地保存失败，请勿刷新页面。'),
        h('div',{className:'pt-scroll'},data.roots.length?data.roots.map(row):h('button',{className:'pt-empty',type:'button',onClick:()=>add()},icon('plus'),'添加第一项')))
    }
    return {inject:['slots'],apply(ctx){
      ctx.effect(()=>{
        const style=document.createElement('style');style.textContent=css;document.head.append(style)
        return ()=>style.remove()
      },'pocket-tree styles')
      ctx.slots.inject('sidebar.panellist',()=>ctx.slots.register({
        name:'sidebar.panellist',id:panel,order:87,label:()=>'任务树'
      },()=>icon('tree')))
      ctx.slots.inject('main',()=>ctx.slots.register({name:'main',key:panel},Tree))
    }}
  }
})
