const visibleTime = 2300;

export const introScript = `try{if(/^\\/(ne\\/?)?$/.test(location.pathname)&&!sessionStorage.getItem("intro")){sessionStorage.setItem("intro","seen");document.documentElement.dataset.intro="";setTimeout(function(){delete document.documentElement.dataset.intro},${visibleTime})}}catch(e){}`;
