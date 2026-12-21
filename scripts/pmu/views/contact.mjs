export default function contact({main,byClass,set}) {
  const panel = byClass(main,'pmu-contact-copy');
  if (panel) set(panel,'data-visit-contact','');
}
