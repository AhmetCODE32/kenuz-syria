import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useSpring, useMotionTemplate, useMotionValue, useTransform } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { placesData } from '../data/placesData';
import { Moon, Sun, Cloud, Route, MapPin, Play, Square } from 'lucide-react';

interface SyriaMap3DProps {
  selectedCity: string;
  onCitySelect: (cityKey: string) => void;
}

const governoratePaths = [
  { id: 'SY-DI', key: 'دمشق', name: 'Damascus', d: 'M65.7,490.2 L64.8,495.4 L61.9,499.4 L53.3,495.5 L52.7,493.4 L48.5,492.3 L47.7,489.9 L51.9,487.7 L61.2,486.1 L64.2,486.4 Z', minX: 47.7, maxX: 65.7, minY: 486.1, maxY: 499.4, cx: 56.7, cy: 492.75 },
  { id: 'SY-RD', key: 'ريف دمشق', name: 'Rif Dimashq', d: 'M277.3,545.3 L249.1,562.7 L187.6,601.2 L179.5,593.7 L165.0,578.6 L163.0,568.6 L160.5,567.2 L155.7,567.8 L148.8,563.9 L145.8,556.5 L142.5,554.1 L133.0,552.1 L130.4,550.2 L128.9,545.3 L125.2,541.3 L122.5,536.1 L116.0,531.1 L88.5,534.4 L87.8,529.6 L81.5,521.3 L69.4,530.0 L68.0,533.4 L63.8,532.3 L52.5,521.0 L49.9,529.3 L42.2,532.1 L33.6,532.6 L31.1,534.5 L26.6,534.7 L22.6,531.3 L22.9,525.7 L17.1,524.4 L15.2,526.5 L13.9,523.9 L15.8,519.0 L10.2,515.7 L9.5,508.6 L13.4,505.0 L13.5,501.8 L19.0,498.0 L20.8,493.9 L20.7,489.6 L25.8,489.0 L30.2,486.7 L32.3,482.4 L29.6,479.5 L19.9,475.1 L22.8,470.9 L22.9,467.4 L28.2,459.8 L34.4,452.8 L44.0,448.7 L49.1,451.4 L54.1,448.7 L65.4,453.0 L68.8,451.1 L68.7,448.4 L62.6,446.4 L58.1,441.3 L63.8,432.5 L71.8,424.4 L80.8,423.5 L82.4,419.0 L89.4,412.4 L95.0,404.9 L99.9,402.9 L115.3,405.0 L123.6,402.0 L133.1,414.2 L140.7,427.1 L144.4,430.5 L156.6,438.1 L164.2,439.6 L171.0,452.1 L181.8,462.6 L195.0,474.4 L198.5,483.6 L205.6,493.5 L212.9,499.3 L218.6,502.6 L225.5,504.4 L233.5,509.7 Z M65.7,490.2 L64.2,486.4 L61.2,486.1 L51.9,487.7 L47.7,489.9 L48.5,492.3 L52.7,493.4 L53.3,495.5 L61.9,499.4 L64.8,495.4 Z', minX: 9.5, maxX: 277.3, minY: 402, maxY: 601.2, cx: 143.4, cy: 501.6 },
  { id: 'SY-HL', key: 'حلب', name: 'Aleppo', d: 'M106.3,133.9 L100.0,131.3 L100.0,123.3 L96.6,120.4 L94.8,113.4 L95.1,109.3 L98.3,104.5 L99.0,93.2 L101.9,84.8 L103.0,76.9 L109.0,66.7 L128.0,73.8 L134.5,74.4 L140.5,76.9 L145.1,81.4 L145.3,91.4 L149.3,94.4 L154.7,90.5 L160.0,91.5 L169.0,89.8 L185.8,93.2 L190.1,93.3 L205.5,83.7 L211.9,81.0 L229.1,77.5 L245.8,70.1 L248.7,69.4 L260.7,61.9 L267.6,59.3 L277.9,59.8 L297.6,65.9 L302.7,68.8 L313.6,80.4 L314.9,86.1 L313.1,90.0 L307.1,91.0 L308.3,96.9 L310.7,97.0 L315.5,93.6 L317.2,95.7 L317.0,104.3 L315.0,116.1 L313.0,120.9 L306.9,129.0 L300.0,133.8 L291.5,138.4 L267.4,142.0 L261.3,145.1 L258.5,148.4 L253.8,156.7 L253.6,163.1 L255.7,168.8 L260.9,175.8 L265.1,179.3 L263.6,186.9 L254.9,198.3 L251.9,205.5 L248.5,221.7 L250.7,226.8 L270.8,248.6 L225.8,248.2 L216.9,246.8 L210.4,244.5 L201.5,238.1 L184.1,239.1 L178.0,238.9 L172.6,235.6 L163.7,232.3 L154.6,227.0 L150.8,222.0 L147.2,211.1 L151.5,207.5 L151.3,203.6 L144.9,198.5 L142.4,197.9 L135.8,186.1 L130.4,177.8 L129.7,169.9 L119.5,164.2 L113.8,157.2 L125.1,146.0 L126.4,142.9 L120.2,135.4 L119.0,131.1 L114.6,132.6 Z', minX: 94.8, maxX: 317.2, minY: 59.3, maxY: 248.6, cx: 206, cy: 153.95 },
  { id: 'SY-HM', key: 'حماة', name: 'Hama', d: 'M163.7,232.3 L172.6,235.6 L178.0,238.9 L184.1,239.1 L201.5,238.1 L210.4,244.5 L216.9,246.8 L225.8,248.2 L270.8,248.6 L274.9,251.7 L277.8,255.5 L277.5,272.1 L272.2,282.5 L270.2,293.6 L256.2,299.7 L251.0,304.2 L247.5,314.9 L243.8,317.5 L237.6,309.4 L230.2,303.2 L228.6,296.6 L226.3,292.9 L222.6,292.2 L217.8,288.9 L199.9,293.3 L193.0,297.9 L192.8,307.4 L189.9,308.0 L187.3,305.3 L179.4,306.8 L176.2,305.5 L174.1,308.1 L170.4,308.0 L166.3,315.0 L162.8,313.9 L160.1,310.4 L154.6,314.2 L150.6,312.4 L136.3,320.7 L130.6,308.3 L126.1,305.4 L118.0,308.8 L111.6,308.9 L102.1,313.3 L96.9,313.0 L92.5,314.5 L87.9,311.2 L88.8,309.0 L85.4,308.1 L80.9,313.4 L79.5,319.1 L77.5,320.6 L71.1,318.5 L69.1,320.6 L65.9,316.7 L66.4,313.9 L62.8,310.4 L61.0,305.3 L48.7,303.8 L48.0,300.4 L57.9,297.9 L61.9,291.9 L61.1,272.2 L61.0,267.2 L58.7,254.1 L56.4,246.1 L58.8,231.9 L59.3,219.3 L57.2,213.6 L60.2,210.8 L61.5,205.1 L63.2,203.6 L64.8,205.5 L70.7,205.0 L72.9,208.6 L78.9,209.3 L79.7,211.5 L77.0,226.3 L77.6,235.0 L76.9,237.0 L80.1,245.2 L86.1,244.2 L89.7,246.0 L91.3,249.0 L103.4,251.6 L108.8,251.9 L121.6,248.8 L123.4,249.1 L130.3,256.5 L134.2,255.6 L140.9,248.1 L141.9,253.0 L140.7,256.6 L142.5,262.0 L150.2,261.5 L152.7,258.5 L155.4,258.2 L155.6,252.9 L154.1,250.5 L151.6,253.3 L148.7,252.8 L152.2,244.6 L156.6,242.4 L161.7,233.3 Z', minX: 48, maxX: 277.8, minY: 203.6, maxY: 320.7, cx: 162.9, cy: 262.15 },
  { id: 'SY-HI', key: 'حمص', name: 'Homs', d: 'M477.1,423.7 L327.0,514.6 L277.3,545.3 L233.5,509.7 L225.5,504.4 L218.6,502.6 L212.9,499.3 L205.6,493.5 L198.5,483.6 L195.0,474.4 L181.8,462.6 L171.0,452.1 L164.2,439.6 L156.6,438.1 L144.4,430.5 L140.7,427.1 L133.1,414.2 L123.6,402.0 L115.3,405.0 L99.9,402.9 L95.0,404.9 L92.0,401.1 L90.9,396.7 L92.8,393.7 L86.2,383.9 L87.9,377.2 L79.4,370.5 L77.8,366.6 L67.1,366.4 L65.8,363.7 L72.7,358.8 L73.4,353.4 L78.4,353.3 L79.0,349.2 L73.7,350.0 L69.1,347.1 L65.2,341.4 L62.9,342.9 L59.9,349.0 L53.5,349.2 L51.1,347.7 L44.0,348.3 L44.8,343.5 L52.5,330.6 L62.2,320.9 L62.8,315.5 L66.4,313.9 L65.9,316.7 L69.1,320.6 L71.1,318.5 L77.5,320.6 L79.5,319.1 L80.9,313.4 L85.4,308.1 L88.8,309.0 L87.9,311.2 L92.5,314.5 L96.9,313.0 L102.1,313.3 L111.6,308.9 L118.0,308.8 L126.1,305.4 L130.6,308.3 L136.3,320.7 L150.6,312.4 L154.6,314.2 L160.1,310.4 L162.8,313.9 L166.3,315.0 L170.4,308.0 L174.1,308.1 L176.2,305.5 L179.4,306.8 L187.3,305.3 L189.9,308.0 L192.8,307.4 L193.0,297.9 L199.9,293.3 L217.8,288.9 L222.6,292.2 L226.3,292.9 L228.6,296.6 L230.2,303.2 L237.6,309.4 L243.8,317.5 L247.5,314.9 L251.0,304.2 L256.2,299.7 L270.2,293.6 L272.2,282.5 L277.5,272.1 L277.8,255.5 L287.1,254.5 L318.1,257.0 L376.9,272.9 L387.6,281.5 L391.0,285.7 L397.7,299.9 L397.5,309.8 L398.5,313.1 L416.2,337.9 Z', minX: 44, maxX: 477.1, minY: 254.5, maxY: 545.3, cx: 260.55, cy: 399.9 },
  { id: 'SY-ID', key: 'إدلب', name: 'Idlib', d: 'M53.0,194.8 L54.6,191.0 L55.5,181.9 L57.9,178.2 L65.5,177.5 L66.5,173.0 L68.6,172.2 L74.9,173.3 L75.6,151.0 L77.3,143.2 L81.3,146.3 L85.3,147.0 L87.3,144.1 L90.4,143.5 L100.3,145.0 L107.7,143.8 L108.3,139.8 L106.3,133.9 L114.6,132.6 L119.0,131.1 L120.2,135.4 L126.4,142.9 L125.1,146.0 L113.8,157.2 L119.5,164.2 L129.7,169.9 L130.4,177.8 L135.8,186.1 L142.4,197.9 L144.9,198.5 L151.3,203.6 L151.5,207.5 L147.2,211.1 L150.8,222.0 L154.6,227.0 L163.7,232.3 L161.7,233.3 L156.6,242.4 L152.2,244.6 L148.7,252.8 L151.6,253.3 L154.1,250.5 L155.6,252.9 L155.4,258.2 L152.7,258.5 L150.2,261.5 L142.5,262.0 L140.7,256.6 L141.9,253.0 L140.9,248.1 L134.2,255.6 L130.3,256.5 L123.4,249.1 L121.6,248.8 L108.8,251.9 L103.4,251.6 L91.3,249.0 L89.7,246.0 L86.1,244.2 L80.1,245.2 L76.9,237.0 L77.6,235.0 L77.0,226.3 L79.7,211.5 L78.9,209.3 L72.9,208.6 L70.7,205.0 L64.8,205.5 L63.2,203.6 L66.8,200.9 L65.5,198.4 L53.6,199.0 Z', minX: 53, maxX: 163.7, minY: 131.1, maxY: 262, cx: 108.35, cy: 196.55 },
  { id: 'SY-HA', key: 'الحسكة', name: 'Hasakah', d: 'M397.2,87.0 L430.7,80.3 L452.9,71.8 L463.1,65.5 L474.5,61.6 L495.4,47.2 L499.6,45.0 L508.9,42.9 L522.6,35.0 L527.7,32.9 L547.0,29.7 L571.7,34.1 L578.6,36.5 L607.3,34.4 L661.5,19.9 L666.0,17.1 L673.5,9.5 L678.4,2.5 L681.7,0.0 L683.1,4.7 L687.7,6.3 L690.2,4.8 L696.8,12.1 L695.2,19.4 L697.3,21.7 L697.7,27.2 L700.0,33.2 L690.4,42.4 L646.6,92.3 L641.1,96.1 L609.1,103.9 L602.4,105.2 L597.3,109.6 L588.6,127.8 L587.8,131.2 L585.2,163.6 L585.7,168.0 L597.1,191.6 L598.9,199.9 L599.8,217.6 L597.7,225.6 L594.3,231.0 L582.4,229.6 L561.7,229.6 L543.3,225.4 L538.0,222.7 L458.4,147.2 L445.2,134.0 L437.4,121.2 L435.1,116.2 L432.7,111.4 L426.2,107.8 L416.7,103.9 L410.4,105.1 L405.9,103.1 L400.6,96.3 Z', minX: 397.2, maxX: 700, minY: 0, maxY: 231, cx: 548.6, cy: 115.5 },
  { id: 'SY-DY', key: 'دير الزور', name: 'Deir ez-Zor', d: 'M594.3,231.0 L589.5,238.6 L588.6,242.5 L588.0,255.1 L583.9,271.1 L583.0,279.0 L585.7,325.7 L584.7,332.2 L567.1,367.9 L563.5,376.5 L558.0,382.0 L531.9,389.5 L477.1,423.7 L416.2,337.9 L398.5,313.1 L397.5,309.8 L397.7,299.9 L391.0,285.7 L387.6,281.5 L376.9,272.9 L421.3,207.2 L422.2,205.5 L417.6,202.8 L418.6,193.5 L428.5,146.6 L435.1,116.2 L437.4,121.2 L445.2,134.0 L458.4,147.2 L538.0,222.7 L543.3,225.4 L561.7,229.6 L582.4,229.6 Z', minX: 376.9, maxX: 594.3, minY: 116.2, maxY: 423.7, cx: 485.6, cy: 269.95 },
  { id: 'SY-SU', key: 'السويداء', name: 'Suwayda', d: 'M187.6,601.2 L147.8,625.7 L130.9,636.3 L113.1,647.9 L110.1,648.3 L103.2,646.3 L98.9,647.3 L95.0,644.2 L80.1,642.0 L80.5,631.0 L81.6,626.4 L78.2,621.0 L79.7,617.8 L78.4,615.0 L68.3,613.4 L68.2,607.0 L73.3,603.8 L73.8,602.0 L70.5,599.4 L64.4,597.8 L65.1,592.3 L64.9,580.8 L62.7,574.8 L62.8,566.0 L71.5,559.4 L85.1,558.5 L84.1,552.8 L80.0,552.2 L77.6,544.1 L77.6,539.6 L81.3,535.2 L88.5,534.4 L116.0,531.1 L122.5,536.1 L125.2,541.3 L128.9,545.3 L130.4,550.2 L133.0,552.1 L142.5,554.1 L145.8,556.5 L148.8,563.9 L155.7,567.8 L160.5,567.2 L163.0,568.6 L165.0,578.6 L179.5,593.7 Z', minX: 62.7, maxX: 187.6, minY: 531.1, maxY: 648.3, cx: 125.15, cy: 589.7 },
  { id: 'SY-QU', key: 'القنيطرة', name: 'Quneitra', d: 'M10.2,515.7 L15.8,519.0 L13.9,523.9 L15.2,526.5 L17.1,524.4 L22.9,525.7 L22.6,531.3 L21.5,537.5 L24.3,541.5 L22.0,545.5 L20.4,553.5 L24.4,564.1 L22.5,562.4 L18.5,563.5 L18.8,569.6 L8.7,578.4 L10.4,572.8 L17.6,561.7 L12.6,558.3 L11.6,546.9 L12.1,543.6 L15.8,543.4 L16.4,534.7 L14.2,534.4 L11.2,522.2 L7.6,521.1 L9.8,519.2 Z', minX: 7.6, maxX: 24.4, minY: 515.7, maxY: 578.4, cx: 16, cy: 547.05 },
  { id: 'SY-DR', key: 'درعا', name: 'Daraa', d: 'M88.5,534.4 L81.3,535.2 L77.6,539.6 L77.6,544.1 L80.0,552.2 L84.1,552.8 L85.1,558.5 L71.5,559.4 L62.8,566.0 L62.7,574.8 L64.9,580.8 L65.1,592.3 L64.4,597.8 L70.5,599.4 L73.8,602.0 L73.3,603.8 L68.2,607.0 L68.3,613.4 L78.4,615.0 L79.7,617.8 L78.2,621.0 L81.6,626.4 L80.5,631.0 L80.1,642.0 L68.2,639.5 L64.5,637.9 L55.1,628.5 L43.6,619.2 L31.8,620.2 L25.2,608.3 L25.1,602.2 L19.9,601.8 L18.4,597.2 L13.6,594.4 L2.0,591.3 L0.0,589.5 L5.1,584.7 L8.7,578.4 L18.8,569.6 L18.5,563.5 L22.5,562.4 L24.4,564.1 L20.4,553.5 L22.0,545.5 L24.3,541.5 L21.5,537.5 L22.6,531.3 L26.6,534.7 L31.1,534.5 L33.6,532.6 L42.2,532.1 L49.9,529.3 L52.5,521.0 L63.8,532.3 L68.0,533.4 L69.4,530.0 L81.5,521.3 L87.8,529.6 Z', minX: 0, maxX: 88.5, minY: 521, maxY: 642, cx: 44.25, cy: 581.5 },
  { id: 'SY-LA', key: 'اللاذقية', name: 'Latakia', d: 'M27.3,266.3 L25.7,262.9 L27.3,258.6 L26.6,246.1 L20.7,238.0 L16.4,234.1 L11.3,234.5 L12.3,229.8 L8.0,227.0 L8.8,224.4 L13.3,218.3 L12.7,212.5 L15.2,211.8 L19.5,204.1 L19.4,197.9 L15.7,190.1 L23.3,190.1 L27.8,181.7 L35.1,180.8 L36.2,187.2 L45.3,190.4 L51.3,195.1 L53.0,194.8 L53.6,199.0 L65.5,198.4 L66.8,200.9 L63.2,203.6 L61.5,205.1 L60.2,210.8 L57.2,213.6 L59.3,219.3 L58.8,231.9 L56.4,246.1 L58.7,254.1 L61.0,267.2 L61.1,272.2 L55.7,269.9 L53.0,271.2 L37.1,272.0 L31.8,268.0 Z', minX: 8, maxX: 66.8, minY: 180.8, maxY: 272.2, cx: 37.4, cy: 226.5 },
  { id: 'SY-TA', key: 'طرطوس', name: 'Tartus', d: 'M44.0,348.3 L36.1,348.2 L29.0,345.2 L25.0,332.2 L25.2,326.9 L23.1,322.9 L19.1,309.5 L20.5,307.8 L20.0,302.5 L23.1,297.1 L21.9,291.9 L22.1,285.8 L28.0,276.8 L30.3,274.6 L27.3,266.3 L31.8,268.0 L37.1,272.0 L53.0,271.2 L55.7,269.9 L61.1,272.2 L61.9,291.9 L57.9,297.9 L48.0,300.4 L48.7,303.8 L61.0,305.3 L62.8,310.4 L66.4,313.9 L62.8,315.5 L62.2,320.9 L52.5,330.6 L44.8,343.5 Z', minX: 19.1, maxX: 66.4, minY: 266.3, maxY: 348.3, cx: 42.75, cy: 307.3 },
  { id: 'SY-RA', key: 'الرقة', name: 'Raqqa', d: 'M270.8,248.6 L250.7,226.8 L248.5,221.7 L251.9,205.5 L254.9,198.3 L263.6,186.9 L265.1,179.3 L260.9,175.8 L255.7,168.8 L253.6,163.1 L253.8,156.7 L258.5,148.4 L261.3,145.1 L267.4,142.0 L291.5,138.4 L300.0,133.8 L306.9,129.0 L313.0,120.9 L315.0,116.1 L317.0,104.3 L317.2,95.7 L315.5,93.6 L310.7,97.0 L308.3,96.9 L307.1,91.0 L313.1,90.0 L314.9,86.1 L313.6,80.4 L316.6,83.5 L322.9,86.8 L330.2,87.8 L347.0,87.0 L354.7,85.9 L370.7,91.3 L376.2,91.0 L397.2,87.0 L400.6,96.3 L405.9,103.1 L410.4,105.1 L416.7,103.9 L426.2,107.8 L432.7,111.4 L435.1,116.2 L428.5,146.6 L418.6,193.5 L417.6,202.8 L422.2,205.5 L421.3,207.2 L376.9,272.9 L318.1,257.0 L287.1,254.5 L277.8,255.5 L274.9,251.7 Z', minX: 248.5, maxX: 435.1, minY: 80.4, maxY: 272.9, cx: 341.8, cy: 176.65 }
];

// Local Geographic Projection
const geoCenters: Record<string, {lat: number, lng: number}> = {
  'دمشق': { lat: 33.513, lng: 36.296 },
  'ريف دمشق': { lat: 33.5, lng: 36.5 },
  'حلب': { lat: 36.2, lng: 37.15 },
  'حماة': { lat: 35.13, lng: 36.75 },
  'حمص': { lat: 34.73, lng: 36.71 },
  'إدلب': { lat: 35.93, lng: 36.63 },
  'الحسكة': { lat: 36.5, lng: 40.7 },
  'دير الزور': { lat: 35.33, lng: 40.14 },
  'السويداء': { lat: 32.7, lng: 36.56 },
  'القنيطرة': { lat: 33.12, lng: 35.82 },
  'درعا': { lat: 32.62, lng: 36.1 },
  'اللاذقية': { lat: 35.52, lng: 35.77 },
  'طرطوس': { lat: 34.88, lng: 35.88 },
  'الرقة': { lat: 35.95, lng: 39.01 }
};

const getLocalCoordinates = (lat: number, lng: number, gov: any) => {
  const geoCenter = geoCenters[gov.key];
  if (!geoCenter) return { x: gov.cx, y: gov.cy };
  
  const dx = (lng - geoCenter.lng) * 150; 
  const dy = (geoCenter.lat - lat) * 150; 
  
  return {
    x: gov.cx + dx,
    y: gov.cy + dy
  };
};

const tradeRoutes = [
  { id: 'route-1', points: ['حلب', 'حماة', 'حمص', 'دمشق'] }, // The Silk Road (Central)
  { id: 'route-2', points: ['اللاذقية', 'حماة', 'الرقة', 'دير الزور'] }, // Coastal to East
];

const categories = ['History', 'Nature', 'Religious', 'City', 'Museum'];

const SyriaMap3D: React.FC<SyriaMap3DProps> = ({ selectedCity, onCitySelect }) => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [hoveredPlace, setHoveredPlace] = useState<any | null>(null);
  
  // New States
  const [isNightMode, setIsNightMode] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string | 'all'>('all');
  const [isTourActive, setIsTourActive] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);

  const selectedGov = governoratePaths.find(gov => gov.key === selectedCity);
  const isSelectedAll = selectedCity === 'all' || !selectedGov;

  // Dragging logic for 3D rotation
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);

  // Determine base rotation before drag
  const baseRotateX = isSelectedAll ? 45 : 15;
  const baseRotateZ = isSelectedAll ? -10 : 0;

  // Add drag offset to base rotation
  const rotateX = useTransform(dragY, [-300, 300], [baseRotateX + 30, baseRotateX - 30]);
  const rotateZ = useTransform(dragX, [-300, 300], [baseRotateZ - 30, baseRotateZ + 30]);

  // Spring values for smoothly animating the viewBox (Zoom)
  const springConfig = { stiffness: 60, damping: 15, mass: 1 };
  const vX = useSpring(0, springConfig);
  const vY = useSpring(0, springConfig);
  const vW = useSpring(700, springConfig);
  const vH = useSpring(700, springConfig);
  
  const animatedViewBox = useMotionTemplate`${vX} ${vY} ${vW} ${vH}`;
  const [effectiveScale, setEffectiveScale] = useState(1);

  // Trigger viewBox animation whenever selection changes
  useEffect(() => {
    if (isSelectedAll || !selectedGov) {
      vX.set(0);
      vY.set(0);
      vW.set(700);
      vH.set(700);
      setEffectiveScale(1);
    } else {
      const padding = 0.55; 
      const width = selectedGov.maxX - selectedGov.minX;
      const height = selectedGov.maxY - selectedGov.minY;
      
      // MİNİMUM BOYUT SINIRI: Eğer şehir çok küçükse (ör: Şam), aşırı yakınlaşmayı (ve bulanıklaşmayı) engellemek için minimum 80 birimlik bir alan kullanırız.
      const rawSize = Math.max(width, height);
      const size = Math.max(rawSize, 80) / padding;
      
      
      vX.set(selectedGov.cx - size / 2);
      vY.set(selectedGov.cy - size / 2);
      vW.set(size);
      vH.set(size);
      
      setEffectiveScale(700 / size);
    }
  }, [selectedCity, selectedGov, isSelectedAll, vX, vY, vW, vH]);

  // Cinematic Drone Tour Logic
  const tourStops = ['دمشق', 'حلب', 'حمص', 'اللاذقية', 'الرقة', 'all'];
  useEffect(() => {
    let interval: any;
    if (isTourActive) {
      interval = setInterval(() => {
        setTourIndex((prev) => {
          const nextIndex = (prev + 1) % tourStops.length;
          onCitySelect(tourStops[nextIndex]);
          return nextIndex;
        });
      }, 5000); // Wait 5 seconds at each stop
    }
    return () => clearInterval(interval);
  }, [isTourActive, onCitySelect]);

  const toggleTour = () => {
    if (!isTourActive) {
      setIsTourActive(true);
      setTourIndex(0);
      onCitySelect(tourStops[0]);
    } else {
      setIsTourActive(false);
      onCitySelect('all');
    }
  };

  const activePlaces = placesData.filter(p => p.lat && p.lng && (isSelectedAll || p.location === selectedCity));

  return (
    <div className={`w-full h-full relative perspective-[1500px] flex flex-col items-center justify-center p-4 min-h-[500px] transition-colors duration-1000 ${isNightMode ? 'bg-stone-950' : 'bg-sky-50'}`}>
      
      {/* Top Bar Controls */}
      <div className="absolute top-4 right-4 z-50 flex gap-3">
        <button 
          onClick={toggleTour}
          className={`p-3 rounded-full shadow-lg backdrop-blur-md transition-all flex items-center justify-center gap-2 font-bold text-sm ${isTourActive ? 'bg-rose-500 text-white border border-rose-400 animate-pulse' : (isNightMode ? 'bg-stone-800 text-stone-300 border border-stone-700 hover:text-emerald-400' : 'bg-white text-stone-600 border border-sky-100 hover:text-emerald-600')}`}
          title={language === 'ar' ? 'جولة سينمائية' : (language === 'tr' ? 'Sinematik Tur' : 'Cinematic Tour')}
        >
          {isTourActive ? <Square size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
          <span className="hidden md:inline">
            {isTourActive 
              ? (language === 'ar' ? 'إيقاف الجولة' : (language === 'tr' ? 'Turu Durdur' : 'Stop Tour'))
              : (language === 'ar' ? 'بدء الجولة' : (language === 'tr' ? 'Turu Başlat' : 'Start Tour'))}
          </span>
        </button>
        <button 
          onClick={() => setIsNightMode(!isNightMode)}
          className={`p-3 rounded-full shadow-lg backdrop-blur-md transition-all ${isNightMode ? 'bg-stone-800 text-yellow-400 border border-stone-700' : 'bg-white text-sky-600 border border-sky-100'}`}
        >
          {isNightMode ? <Moon size={24} /> : <Sun size={24} />}
        </button>
      </div>

      {/* Clouds Layer (Only visible in Day Mode) */}
      <AnimatePresence>
        {!isNightMode && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1 }}
            className="absolute inset-0 pointer-events-none overflow-hidden z-0"
          >
            <motion.div animate={{ x: [0, 1000] }} transition={{ repeat: Infinity, duration: 120, ease: "linear" }} className="absolute top-20 -left-64 opacity-40">
              <Cloud size={160} className="text-white drop-shadow-xl" />
            </motion.div>
            <motion.div animate={{ x: [0, 800] }} transition={{ repeat: Infinity, duration: 90, ease: "linear", delay: 10 }} className="absolute top-80 -left-32 opacity-20 scale-150">
              <Cloud size={200} className="text-white drop-shadow-xl" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        className="w-full max-w-[700px] aspect-square relative z-10 cursor-grab active:cursor-grabbing"
        drag
        dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
        dragElastic={0.6}
        style={{ 
          rotateX, 
          rotateZ, 
          transformStyle: 'preserve-3d',
          y: isSelectedAll ? 30 : 0,
          scale: 1
        }}
        onDrag={(e, info) => {
          dragX.set(info.offset.x);
          dragY.set(info.offset.y);
        }}
        onDragEnd={() => {
          // Snap back gently
          dragX.set(0);
          dragY.set(0);
        }}
      >
        <motion.svg
          style={{ viewBox: animatedViewBox } as any}
          className="w-full h-full overflow-visible filter"
        >
          <defs>
            <filter id="deep-shadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy={25 / effectiveScale} stdDeviation={20 / effectiveScale} floodOpacity={isNightMode ? "0.5" : "0.2"} floodColor={isNightMode ? "#000" : "#0c4a6e"} />
            </filter>
            
            <filter id="emerald-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation={15 / effectiveScale} result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>



            {/* Night Mode Gradients */}
            <linearGradient id="night-unselected" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#292524" />
              <stop offset="100%" stopColor="#1c1917" />
            </linearGradient>

            <linearGradient id="night-selected" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="100%" stopColor="#064e3b" />
            </linearGradient>

            {/* Day Mode Gradients */}
            <linearGradient id="day-unselected" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#d6d3d1" />
              <stop offset="100%" stopColor="#a8a29e" />
            </linearGradient>

            <linearGradient id="day-selected" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>

            <radialGradient id="dotGradient" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fcd34d" />
              <stop offset="100%" stopColor="#d97706" />
            </radialGradient>
          </defs>

          <g filter="url(#deep-shadow)">
            {/* Draw Governorates */}
            {governoratePaths.map((gov) => {
              const isSelected = selectedCity === gov.key;
              const localizedName = (t.cities as any)[gov.key] || gov.name;
              
              return (
                <motion.g
                  key={gov.id}
                  onClick={() => onCitySelect(gov.key)}
                  initial={{ z: 0 }}
                  whileHover={{ 
                    y: isSelectedAll ? -5 : 0,
                    transition: { duration: 0.3 }
                  }}
                  animate={{ 
                    opacity: isSelectedAll ? 1 : (isSelected ? 1 : (isNightMode ? 0.3 : 0.6))
                  }}
                  style={{ transformOrigin: `${gov.cx}px ${gov.cy}px` }}
                >
                  {/* Extrusion layer */}
                  <path
                    d={gov.d}
                    fill={isSelected ? (isNightMode ? '#022c22' : '#064e3b') : (isNightMode ? '#000' : '#78716c')}
                    className="transition-colors duration-700"
                    transform="translate(-3, 15)"
                  />
                  
                  {/* Middle layer */}
                  <path
                    d={gov.d}
                    fill={isSelected ? (isNightMode ? '#064e3b' : '#059669') : (isNightMode ? '#0c0a09' : '#a8a29e')}
                    className="transition-colors duration-700"
                    transform="translate(-1.5, 7.5)"
                  />

                  {/* Top Surface Layer with Realistic Texture */}
                  <path
                    d={gov.d}
                    fill={isSelected 
                      ? (isNightMode ? 'url(#night-selected)' : 'url(#day-selected)') 
                      : (isNightMode ? 'url(#night-unselected)' : 'url(#day-unselected)')}
                    stroke={isSelected 
                      ? (isNightMode ? '#34d399' : '#a7f3d0') 
                      : (isNightMode ? '#57534e' : '#f5f5f4')}
                    strokeWidth={isSelectedAll ? "1.5" : 1.5/effectiveScale}
                    filter={isSelected && !isSelectedAll && isNightMode ? 'url(#emerald-glow)' : ''}
                    className="transition-all duration-700 cursor-pointer"
                  />
                  {isSelectedAll && <title>{localizedName}</title>}
                </motion.g>
              );
            })}

            {/* Animated Trade Routes (Silk Road) */}
            {isSelectedAll && tradeRoutes.map(route => {
              // Create SVG path string connecting the centers of the cities in the route
              const pathD = route.points.map((cityName, idx) => {
                const gov = governoratePaths.find(g => g.key === cityName);
                if (!gov) return '';
                return `${idx === 0 ? 'M' : 'L'}${gov.cx},${gov.cy}`;
              }).join(' ');

              return (
                <g key={route.id} className="pointer-events-none">
                  <path
                    d={pathD}
                    fill="none"
                    stroke={isNightMode ? '#34d399' : '#0284c7'}
                    strokeWidth="2"
                    strokeDasharray="4 8"
                    opacity="0.3"
                  />
                  {/* Glowing particle moving along the path */}
                  <motion.circle
                    r="4"
                    fill={isNightMode ? '#10b981' : '#0284c7'}
                    filter={isNightMode ? 'url(#emerald-glow)' : ''}
                    animate={{
                      offsetDistance: ["0%", "100%"]
                    }}
                    transition={{
                      duration: 10,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                    style={{
                      offsetPath: `path('${pathD}')`
                    } as any}
                  />
                </g>
              );
            })}

            {/* Render place dots */}
            <AnimatePresence>
              {activePlaces.map((place, i) => {
                const gov = governoratePaths.find(g => g.key === place.location);
                if (!gov) return null;
                const { x, y } = getLocalCoordinates(place.lat!, place.lng!, gov);
                const isFilteredOut = activeCategory !== 'all' && place.category !== activeCategory;
                
                return (
                  <motion.g
                    key={place.id}
                    initial={{ opacity: 0, scale: 0, y: -20 }}
                    animate={{ 
                      opacity: isFilteredOut ? 0.1 : 1, 
                      scale: isFilteredOut ? 0.5 : 1, 
                      y: 0 
                    }}
                    exit={{ opacity: 0, scale: 0 }}
                    transition={{ delay: i * 0.03 + 0.2, type: 'spring', bounce: 0.5 }}
                    onMouseEnter={() => setHoveredPlace({ ...place, x, y })}
                    onMouseLeave={() => setHoveredPlace(null)}
                    onClick={() => navigate(`/place/${place.id}`)}
                    className={isFilteredOut ? 'pointer-events-none' : 'cursor-pointer'}
                  >
                    {!isFilteredOut && (
                      <motion.circle
                        cx={x} cy={y} r={12 / effectiveScale} fill="#fcd34d"
                        initial={{ opacity: 0.8, scale: 1 }}
                        animate={{ opacity: 0, scale: 2 }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                      />
                    )}
                    <circle cx={x} cy={y} r={4 / effectiveScale} fill="url(#dotGradient)" stroke="#fff" strokeWidth={1.5 / effectiveScale} />
                    <circle cx={x} cy={y} r={1.5 / effectiveScale} fill="#fff" />
                  </motion.g>
                );
              })}
            </AnimatePresence>
          </g>
        </motion.svg>
      </motion.div>



      {/* Category Filters (Visible when a city is selected) */}
      <AnimatePresence>
        {!isSelectedAll && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-32 z-20 flex gap-2 flex-wrap justify-center px-4"
          >
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-2 rounded-full text-sm font-bold transition-all shadow-lg backdrop-blur-md ${activeCategory === 'all' ? 'bg-emerald-500 text-white' : (isNightMode ? 'bg-stone-800/80 text-stone-400 border border-stone-700' : 'bg-white/80 text-stone-600 border border-stone-200')}`}
            >
              {language === 'ar' ? 'الكل' : (language === 'tr' ? 'Tümü' : 'All')}
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-bold transition-all shadow-lg backdrop-blur-md ${activeCategory === cat ? 'bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.5)]' : (isNightMode ? 'bg-stone-800/80 text-stone-400 border border-stone-700 hover:text-stone-200' : 'bg-white/80 text-stone-600 border border-stone-200 hover:text-stone-900')}`}
              >
                {cat}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating UI for current selection */}
      <div className={`mt-8 backdrop-blur-xl px-8 py-4 rounded-3xl border z-10 pointer-events-none transition-all ${isNightMode ? 'bg-stone-900/80 shadow-[0_0_40px_rgba(16,185,129,0.15)] border-stone-800' : 'bg-white/90 shadow-xl border-sky-100'}`}>
        <span className={`text-xs font-black uppercase tracking-widest block mb-1 ${isNightMode ? 'text-stone-500' : 'text-sky-600'}`}>
          {language === 'ar' ? 'المحافظة المحددة' : (language === 'tr' ? 'Seçili Şehir' : 'Selected City')}
        </span>
        <span className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent">
          {selectedCity === 'all' 
            ? (language === 'ar' ? 'جميع المحافظات' : (language === 'tr' ? 'Tüm Şehirler' : 'All Cities')) 
            : (t.cities as any)[selectedCity]}
        </span>
      </div>
    </div>
  );
};

export default SyriaMap3D;
