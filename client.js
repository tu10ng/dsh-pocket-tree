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
      .pocket-tree header button {width:28px;height:28px}
      .pocket-tree header .pt-sort {margin-left:auto;width:auto;padding:0 6px;font-size:14px}
      .pt-scroll {overflow:auto;min-height:0;flex:1;overscroll-behavior:contain;padding-bottom:24px}
      .pt-group {margin-left:14px;border-left:1px solid var(--dsw-alias-border-l3,var(--soft));padding-left:17px}
      .pt-row {min-width:145px;padding:4px 3px;align-items:flex-start}
      .pt-row:hover,.pt-row:focus-within {background:var(--soft)}
      .pt-row:focus-within:before {content:'';position:absolute;left:0;top:4px;bottom:4px;width:2px;border-radius:2px;background:var(--blue)}
      .pt-text {display:grid;flex:1;min-width:0;grid-template-columns:minmax(0,1fr);user-select:text}
      .pt-text textarea,.pt-selection {grid-area:1/1;width:100%;min-width:0;box-sizing:border-box;resize:none;border:0;outline:none;box-shadow:none;color:inherit;background:transparent;font:inherit;line-height:1.45;padding:1px 2px;margin:0;overflow:hidden;field-sizing:content;min-height:22px;user-select:text;white-space:pre-wrap;overflow-wrap:anywhere;cursor:text}
      .pt-selection {display:none}
      .pt-scroll.pt-selecting .pt-selection {display:block}
      .pt-scroll.pt-selecting textarea {opacity:0;pointer-events:none}
      .pt-scroll.pt-selected textarea {pointer-events:auto;z-index:1}
      .pt-scroll.pt-selected .pt-selection {pointer-events:none}
      .pt-scroll {outline:none;user-select:text}
      .pt-row button {user-select:none}
      .pt-row textarea::placeholder {color:var(--dsw-alias-label-caption,#999)}
      .pt-row.done textarea:not(:focus),.pt-row.done .pt-selection {text-decoration:line-through}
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
      return h('div',{className:'pt-text'},
        h('textarea',{ref,rows:1,value:node.text,placeholder:'输入任务…','aria-label':'任务内容',onChange:e=>edit(node.id,e.target.value)}),
        h('span',{className:'pt-selection','aria-hidden':true},node.text))
    }
    // Textareas have separate selections. Only switch to the shared text layer
    // when a drag leaves its starting editor; ordinary editing stays native.
    function useTextSelection(root,data){
      useLayoutEffect(()=>{
        const area=root.current.querySelector('.pt-scroll')
        if(!area)return
        const doc=area.ownerDocument, selection=doc.getSelection()
        let start,anchor,frame,point
        function stop(){
          cancelAnimationFrame(frame)
          if(anchor)area.classList.add('pt-selected')
          start=anchor=null
          doc.removeEventListener('mousemove',move,true)
          doc.removeEventListener('mouseup',stop,true)
          window.removeEventListener('blur',stop)
        }
        function clear(e){
          if(e?.type==='focusout'&&!area.classList.contains('pt-selected'))return
          stop()
          if(!area.classList.contains('pt-selecting'))return
          if(area.contains(selection.anchorNode))selection.removeAllRanges()
          area.classList.remove('pt-selecting','pt-selected')
        }
        function down(e){
          if(e.button!==0)return
          clear()
          if(e.target.tagName!=='TEXTAREA'||e.detail>1||e.shiftKey)return
          const input=e.target, rect=input.getBoundingClientRect()
          start={input,x:e.clientX-rect.left,y:e.clientY-rect.top}
          doc.addEventListener('mousemove',move,true)
          doc.addEventListener('mouseup',stop,true)
          window.addEventListener('blur',stop)
        }
        function hit(span,x,y){
          const r=span.getBoundingClientRect()
          if(y<r.top)return [span,0]
          if(y>r.bottom)return [span,span.childNodes.length]
          const px=Math.max(r.left+2,Math.min(x,r.right-2))
          const pos=doc.caretPositionFromPoint?.(px,y)
          const range=pos?null:doc.caretRangeFromPoint?.(px,y)
          const node=pos?.offsetNode||range?.startContainer
          if(node&&span.contains(node))return [node,pos?.offset??range.startOffset]
          return [span,x<=r.left?0:span.childNodes.length]
        }
        function update(){
          const {clientX:x,clientY:y}=point,rect=area.getBoundingClientRect()
          const dy=y<rect.top? -12:y>rect.bottom?12:0
          if(dy){
            const before=area.scrollTop
            area.scrollTop+=dy
            if(area.scrollTop!==before)frame=requestAnimationFrame(update)
          }
          const spans=area.querySelectorAll('.pt-selection')
          let lo=0,hi=spans.length-1
          while(lo<hi){
            const mid=(lo+hi)>>1
            if(spans[mid].getBoundingClientRect().bottom+4<y)lo=mid+1
            else hi=mid
          }
          selection.setBaseAndExtent(...anchor,...hit(spans[lo],x,y))
        }
        function move(e){
          if(!(e.buttons&1))return stop()
          if(!anchor){
            const r=start.input.getBoundingClientRect()
            if(e.clientY>=r.top-4&&e.clientY<=r.bottom+4)return
            area.classList.add('pt-selecting')
            area.focus({preventScroll:true})
            anchor=hit(start.input.nextElementSibling,r.left+start.x,r.top+start.y)
          }
          e.preventDefault()
          point=e;cancelAnimationFrame(frame);update()
        }
        function copy(e){
          if(!area.classList.contains('pt-selecting')||selection.isCollapsed||!area.contains(selection.anchorNode)||!area.contains(selection.focusNode))return
          const range=selection.getRangeAt(0),lines=[]
          for(const span of area.querySelectorAll('.pt-selection')){
            if(!range.intersectsNode(span))continue
            const part=range.cloneRange()
            if(!span.contains(range.startContainer))part.setStart(span,0)
            if(!span.contains(range.endContainer))part.setEnd(span,span.childNodes.length)
            lines.push(part.toString())
          }
          e.clipboardData.setData('text/plain',lines.join('\n'))
          e.preventDefault();e.stopPropagation()
        }
        function key(e){if(e.key==='Escape'||e.key==='Tab')clear()}
        area.addEventListener('mousedown',down,true)
        area.addEventListener('copy',copy)
        area.addEventListener('keydown',key)
        area.addEventListener('focusout',clear)
        return ()=>{
          clear()
          area.removeEventListener('mousedown',down,true)
          area.removeEventListener('copy',copy)
          area.removeEventListener('keydown',key)
          area.removeEventListener('focusout',clear)
        }
      },[root,data])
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
      useTextSelection(root,data)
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
      function unfinishedLast(list){
        list.sort((a,b)=>Number(!!b.done)-Number(!!a.done))
        for(const node of list)if(node.children.length)unfinishedLast(node.children)
      }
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
        h('header',null,icon('tree'),'任务树',
          h('button',{type:'button',className:'pt-sort',title:'各层级分别排序，保留组内原顺序',onClick:()=>change(d=>unfinishedLast(d.roots))},'未完成置底'),
          button('新建顶层任务 · Ctrl+Enter','plus',()=>add())),
        error&&h('div',{role:'alert'},'本地保存失败，请勿刷新页面。'),
        h('div',{className:'pt-scroll',tabIndex:-1},data.roots.length?data.roots.map(row):h('button',{className:'pt-empty',type:'button',onClick:()=>add()},icon('plus'),'添加第一项')))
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
