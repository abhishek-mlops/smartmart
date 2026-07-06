import pptxgen from 'pptxgenjs';
import { SlideContent } from '../types';

export function exportToPPTX(slides: SlideContent[], presenterName: string, presenterRole: string) {
  const pptx = new pptxgen();
  
  // Set presentation layout to standard 16:9 widescreen
  pptx.layout = 'LAYOUT_169';

  slides.forEach((slideData, idx) => {
    const slide = pptx.addSlide();
    
    // Add slide presenter notes if any
    if (slideData.presenterNotes) {
      slide.addNotes(slideData.presenterNotes);
    }

    // SLIDE 1: COVER SLIDE (SPECIAL DARK DESIGN)
    if (idx === 0) {
      slide.background = { fill: '0F172A' }; // Slate 900
      
      // Category / Top Tag
      slide.addText(slideData.category || 'INTERNSHIP REPORT', {
        x: 1.0,
        y: 1.1,
        w: 8.0,
        h: 0.4,
        fontSize: 11,
        bold: true,
        color: '10B981', // Emerald 500
        fontFace: 'Arial'
      });

      // Main Title
      slide.addText(slideData.title, {
        x: 1.0,
        y: 1.5,
        w: 8.0,
        h: 1.6,
        fontSize: 26,
        bold: true,
        color: 'FFFFFF',
        fontFace: 'Arial',
        valign: 'top',
        lineSpacing: 1.2
      });

      // Subtitle
      if (slideData.subtitle) {
        slide.addText(slideData.subtitle, {
          x: 1.0,
          y: 3.2,
          w: 8.0,
          h: 0.6,
          fontSize: 13,
          italic: true,
          color: '94A3B8', // Slate 400
          fontFace: 'Arial',
          valign: 'top'
        });
      }

      // Metadata Items (Presenter, Role, Institution)
      const metadata = slideData.aboutItems || [
        { label: 'Presented By', value: presenterName },
        { label: 'Designation', value: presenterRole },
        { label: 'Institution', value: 'AIMIT, St. Aloysius' },
        { label: 'Internship Host', value: 'Prodigy InfoTech' }
      ];

      metadata.forEach((item, index) => {
        const itemWidth = 2.0;
        const startX = 1.0 + index * 2.1;
        if (startX + itemWidth <= 9.5) {
          // Label (small and emerald colored)
          slide.addText(item.label.toUpperCase(), {
            x: startX,
            y: 4.2,
            w: itemWidth,
            h: 0.25,
            fontSize: 8,
            bold: true,
            color: '34D399', // Emerald 400
            fontFace: 'Arial'
          });

          // Value (bold and white)
          slide.addText(item.value, {
            x: startX,
            y: 4.45,
            w: itemWidth,
            h: 0.5,
            fontSize: 10,
            bold: true,
            color: 'FFFFFF',
            fontFace: 'Arial',
            valign: 'top'
          });
        }
      });

      return; // Skip standard layout for slide 1
    }

    // STANDARD LIGHT SLIDE LAYOUT (SLIDES 2-10)
    slide.background = { fill: 'F8FAFC' }; // Slate 50

    // Footer Text
    slide.addText(`${presenterName} | Java Development Intern Report`, {
      x: 0.6,
      y: 5.25,
      w: 6.0,
      h: 0.3,
      fontSize: 8,
      color: '64748B', // Slate 500
      fontFace: 'Arial'
    });

    slide.addText(`Slide ${idx + 1} of ${slides.length}`, {
      x: 8.0,
      y: 5.25,
      w: 1.4,
      h: 0.3,
      fontSize: 8,
      align: 'right',
      color: '64748B',
      fontFace: 'Arial'
    });

    // Top Category
    slide.addText(slideData.category.toUpperCase(), {
      x: 0.6,
      y: 0.35,
      w: 8.8,
      h: 0.3,
      fontSize: 9,
      bold: true,
      color: '059669', // Emerald 600
      fontFace: 'Arial'
    });

    // Main Title
    slide.addText(slideData.title, {
      x: 0.6,
      y: 0.6,
      w: 8.8,
      h: 0.5,
      fontSize: 20,
      bold: true,
      color: '0F172A', // Slate 900
      fontFace: 'Arial'
    });

    // Optional Subtitle/Summary Text
    let contentYStart = 1.2;
    if (slideData.subtitle) {
      slide.addText(slideData.subtitle, {
        x: 0.6,
        y: 1.1,
        w: 8.8,
        h: 0.45,
        fontSize: 10.5,
        color: '475569', // Slate 600
        fontFace: 'Arial',
        valign: 'top'
      });
      contentYStart = 1.55;
    }

    // CONTENT RENDER ROUTER:

    // Case A: Slide has aboutItems (Metadata layout, e.g. Slide 2)
    if (slideData.aboutItems && slideData.aboutItems.length > 0) {
      const items = slideData.aboutItems;
      items.forEach((item, index) => {
        const col = index % 2;
        const row = Math.floor(index / 2);
        
        const cardX = 0.6 + col * 4.5;
        const cardY = contentYStart + row * 1.7;
        const cardW = 4.3;
        const cardH = 1.5;

        // Draw card boundary
        slide.addText('', {
          x: cardX,
          y: cardY,
          w: cardW,
          h: cardH,
          fill: { color: 'FFFFFF' },
          line: { color: 'E2E8F0', width: 1 }
        });

        // Label
        slide.addText(item.label.toUpperCase(), {
          x: cardX + 0.25,
          y: cardY + 0.2,
          w: cardW - 0.5,
          h: 0.3,
          fontSize: 8.5,
          bold: true,
          color: '059669', // Emerald 600
          fontFace: 'Arial'
        });

        // Value
        slide.addText(item.value, {
          x: cardX + 0.25,
          y: cardY + 0.5,
          w: cardW - 0.5,
          h: 0.8,
          fontSize: 12,
          bold: true,
          color: '1E293B', // Slate 800
          fontFace: 'Arial',
          valign: 'top',
          lineSpacing: 1.25
        });
      });
    }

    // Case B: Slide has cards (4 items, e.g. Slide 3, Slide 7)
    else if (slideData.cards && slideData.cards.length === 4) {
      const cards = slideData.cards;
      cards.forEach((card, index) => {
        const col = index % 2;
        const row = Math.floor(index / 2);
        
        const cardX = 0.6 + col * 4.5;
        const cardY = contentYStart + row * 1.75;
        const cardW = 4.3;
        const cardH = 1.6;

        // Card container
        slide.addText('', {
          x: cardX,
          y: cardY,
          w: cardW,
          h: cardH,
          fill: { color: 'FFFFFF' },
          line: { color: 'E2E8F0', width: 1 }
        });

        // Card title
        slide.addText(card.title, {
          x: cardX + 0.25,
          y: cardY + 0.2,
          w: cardW - 0.5,
          h: 0.3,
          fontSize: 11.5,
          bold: true,
          color: '059669', // Emerald 600
          fontFace: 'Arial'
        });

        // Card description
        slide.addText(card.description, {
          x: cardX + 0.25,
          y: cardY + 0.55,
          w: cardW - 0.5,
          h: 0.9,
          fontSize: 9.5,
          color: '475569', // Slate 600
          fontFace: 'Arial',
          valign: 'top',
          lineSpacing: 1.2
        });
      });
    }

    // Case C: Slide has cards (5 items, e.g. Slide 5 Tech Stack)
    else if (slideData.cards && slideData.cards.length === 5) {
      const cards = slideData.cards;
      // Let's arrange them in a 3 + 2 layout
      cards.forEach((card, index) => {
        let cardX = 0.6;
        let cardY = contentYStart;
        const cardW = 2.8;
        const cardH = 1.6;

        if (index < 3) {
          cardX = 0.6 + index * 3.0;
          cardY = contentYStart;
        } else {
          cardX = 2.1 + (index - 3) * 3.0;
          cardY = contentYStart + 1.75;
        }

        // Card container
        slide.addText('', {
          x: cardX,
          y: cardY,
          w: cardW,
          h: cardH,
          fill: { color: 'FFFFFF' },
          line: { color: 'E2E8F0', width: 1 }
        });

        // Card title
        slide.addText(card.title, {
          x: cardX + 0.2,
          y: cardY + 0.15,
          w: cardW - 0.4,
          h: 0.3,
          fontSize: 11,
          bold: true,
          color: '059669', // Emerald 600
          fontFace: 'Arial'
        });

        // Optional meta tag
        if (card.meta) {
          slide.addText(card.meta.toUpperCase(), {
            x: cardX + 0.2,
            y: cardY + 0.45,
            w: cardW - 0.4,
            h: 0.2,
            fontSize: 7.5,
            bold: true,
            color: '64748B', // Slate 500
            fontFace: 'Arial'
          });
        }

        // Card description
        slide.addText(card.description, {
          x: cardX + 0.2,
          y: cardY + 0.65,
          w: cardW - 0.4,
          h: 0.8,
          fontSize: 9,
          color: '475569', // Slate 600
          fontFace: 'Arial',
          valign: 'top',
          lineSpacing: 1.15
        });
      });
    }

    // Case D: Slide has processSteps (3 items, e.g. Slide 6 Architecture)
    else if (slideData.processSteps && slideData.processSteps.length === 3) {
      const steps = slideData.processSteps;
      steps.forEach((step, index) => {
        const cardX = 0.6 + index * 3.0;
        const cardY = contentYStart + 0.2;
        const cardW = 2.8;
        const cardH = 3.1;

        // Container
        slide.addText('', {
          x: cardX,
          y: cardY,
          w: cardW,
          h: cardH,
          fill: { color: 'FFFFFF' },
          line: { color: 'E2E8F0', width: 1 }
        });

        // Step number badge
        slide.addText(`0${step.step}`, {
          x: cardX + 0.25,
          y: cardY + 0.25,
          w: 1.0,
          h: 0.5,
          fontSize: 22,
          bold: true,
          color: '34D399', // Emerald 400
          fontFace: 'Arial'
        });

        // Step title
        slide.addText(step.title, {
          x: cardX + 0.25,
          y: cardY + 0.85,
          w: cardW - 0.5,
          h: 0.5,
          fontSize: 11.5,
          bold: true,
          color: '0F172A', // Slate 900
          fontFace: 'Arial',
          valign: 'top'
        });

        // Step description
        slide.addText(step.description, {
          x: cardX + 0.25,
          y: cardY + 1.4,
          w: cardW - 0.5,
          h: 1.5,
          fontSize: 9.5,
          color: '475569', // Slate 600
          fontFace: 'Arial',
          valign: 'top',
          lineSpacing: 1.2
        });
      });
    }

    // Case E: Slide has processSteps (6 items, e.g. Slide 8 Dev Process)
    else if (slideData.processSteps && slideData.processSteps.length === 6) {
      const steps = slideData.processSteps;
      steps.forEach((step, index) => {
        const col = index % 3;
        const row = Math.floor(index / 3);
        
        const cardX = 0.6 + col * 3.0;
        const cardY = contentYStart + row * 1.75;
        const cardW = 2.8;
        const cardH = 1.6;

        // Container
        slide.addText('', {
          x: cardX,
          y: cardY,
          w: cardW,
          h: cardH,
          fill: { color: 'FFFFFF' },
          line: { color: 'E2E8F0', width: 1 }
        });

        // Step badge & Title side-by-side
        slide.addText(`0${step.step}`, {
          x: cardX + 0.2,
          y: cardY + 0.15,
          w: 0.5,
          h: 0.3,
          fontSize: 14,
          bold: true,
          color: '10B981', // Emerald 500
          fontFace: 'Arial'
        });

        slide.addText(step.title, {
          x: cardX + 0.7,
          y: cardY + 0.15,
          w: cardW - 0.9,
          h: 0.35,
          fontSize: 10,
          bold: true,
          color: '0F172A',
          fontFace: 'Arial',
          valign: 'middle'
        });

        // Step description
        slide.addText(step.description, {
          x: cardX + 0.2,
          y: cardY + 0.55,
          w: cardW - 0.4,
          h: 0.9,
          fontSize: 8.5,
          color: '475569',
          fontFace: 'Arial',
          valign: 'top',
          lineSpacing: 1.15
        });
      });
    }

    // Case F: Special Slide 9 layout (Testing Results & Key Learnings mixed)
    else if (slideData.testStatus && slideData.bulletPoints) {
      const tests = slideData.testStatus;
      const bullets = slideData.bulletPoints;

      // Left Half: Testing Results table
      slide.addText('SIMULATED SYSTEM TEST LOG', {
        x: 0.6,
        y: contentYStart,
        w: 4.2,
        h: 0.3,
        fontSize: 9,
        bold: true,
        color: '475569',
        fontFace: 'Arial'
      });

      tests.forEach((test, testIdx) => {
        const rowY = contentYStart + 0.4 + testIdx * 0.7;
        
        // Row box
        slide.addText('', {
          x: 0.6,
          y: rowY,
          w: 4.2,
          h: 0.6,
          fill: { color: 'FFFFFF' },
          line: { color: 'E2E8F0', width: 1 }
        });

        // Checkmark badge or "PASS"
        slide.addText('✔ PASS', {
          x: 0.75,
          y: rowY + 0.15,
          w: 0.8,
          h: 0.3,
          fontSize: 9,
          bold: true,
          color: '059669', // Emerald 600
          fontFace: 'Arial',
          fill: { color: 'D1FAE5' } // Emerald 100 bg
        });

        // App Name
        slide.addText(test.app, {
          x: 1.65,
          y: rowY + 0.1,
          w: 3.0,
          h: 0.22,
          fontSize: 10,
          bold: true,
          color: '1E293B',
          fontFace: 'Arial'
        });

        // Validation badge description
        slide.addText(test.badge, {
          x: 1.65,
          y: rowY + 0.32,
          w: 3.0,
          h: 0.2,
          fontSize: 8,
          color: '64748B',
          fontFace: 'Arial'
        });
      });

      // Right Half: Bullet Points for Key Learnings
      slide.addText('ACADEMIC & PRACTICAL TAKEAWAYS', {
        x: 5.1,
        y: contentYStart,
        w: 4.3,
        h: 0.3,
        fontSize: 9,
        bold: true,
        color: '475569',
        fontFace: 'Arial'
      });

      bullets.forEach((bp, bpIdx) => {
        const bpY = contentYStart + 0.4 + bpIdx * 0.58;
        
        // Bullet sign "•"
        slide.addText('•', {
          x: 5.1,
          y: bpY,
          w: 0.2,
          h: 0.5,
          fontSize: 11,
          bold: true,
          color: '10B981',
          fontFace: 'Arial'
        });

        // Bullet text
        slide.addText(bp, {
          x: 5.3,
          y: bpY,
          w: 4.1,
          h: 0.5,
          fontSize: 9,
          color: '334155', // Slate 700
          fontFace: 'Arial',
          valign: 'top',
          lineSpacing: 1.15
        });
      });
    }

    // Case G: Slide has bulletPoints only (e.g. Slide 4, Slide 10)
    else if (slideData.bulletPoints && slideData.bulletPoints.length > 0) {
      const bullets = slideData.bulletPoints;
      
      bullets.forEach((bp, bpIdx) => {
        const bpY = contentYStart + 0.15 + bpIdx * 0.65;
        
        // Custom card/strip for bullet points
        slide.addText('', {
          x: 0.6,
          y: bpY,
          w: 8.8,
          h: 0.52,
          fill: { color: 'FFFFFF' },
          line: { color: 'F1F5F9', width: 1 }
        });

        // Check/Bullet symbol
        slide.addText('✔', {
          x: 0.85,
          y: bpY + 0.13,
          w: 0.3,
          h: 0.3,
          fontSize: 11,
          bold: true,
          color: '059669', // Emerald 600
          fontFace: 'Arial'
        });

        // Bullet content
        slide.addText(bp, {
          x: 1.25,
          y: bpY + 0.1,
          w: 8.0,
          h: 0.35,
          fontSize: 10.5,
          color: '1E293B', // Slate 800
          fontFace: 'Arial',
          valign: 'middle'
        });
      });
    }
  });

  // Write/Download presentation
  pptx.writeFile({ fileName: 'Java_Console_Applications_Internship_Report.pptx' });
}
