// The bear logo as text. Standards draws it in the character that starts every rule heading.
export const bear = `                                     ####
                                   ##############
                                  ###################
                                  #####################
                                ########################
                              ###########################
                            #######################  ######
                ###################################  #########
            ####################################################
          #####################################################
        #######################################################
      #######################################################
     #####################################################
     ################################################
    ###############################################
   ###############################################
   ###############################################
   ##############################################
  ###############################################
  ###############################################
  ##############################################
  ##############################################
 ###################################### ########
 ###############         #############  ########
 ##############  #######  ############  ########
 #############  #########  ###########  ########
##############  #########  ############  #########
##############  ##########  ############  #########
 #############   #########   ############ #########`;

export const columns = 64;
export const rows = bear.split("\n").map(row => row.padEnd(columns));
const symbols = "const{}=>[]lint()&&test();typecheck./*+-";
export const duration = 3200;

// The lines slip out of place, then the rules put them straight one by one, top to bottom.
export type Ripple = { x: number; y: number; start: number };

function slipped(row: string, y: number, elapsed: number) {
  const straight = 750 + y * 75;
  if (elapsed >= straight + 100) return row;
  const start = row.length - row.trimStart().length;
  const slip = Math.max(-start, (y * 7) % 13 - 6);
  const by = Math.round(slip * (elapsed >= straight ? .3 : Math.min(1, elapsed / 420)));
  return by < 0 ? row.slice(-by).padEnd(columns) : " ".repeat(by) + row;
}

/** The same bear, written over and over in the letters of a word. */
export function spell(word: string) {
  let letter = 0;
  return rows.map((row) => row.replace(/#/g, () => word[letter++ % word.length]));
}

export function frame(elapsed: number, ripple?: Ripple, drawn = rows) {
  const tick = Math.floor(elapsed / 85);
  return drawn.map((row, y) => Array.from(slipped(row, y, elapsed), (character, x) => {
    const seed = x * 17 + y * 43 + x * y;
    if (ripple) {
      const distance = Math.hypot(x - ripple.x, (y - ripple.y) * 1.65);
      const age = elapsed - ripple.start - distance * 14;
      if (distance < 24 && age >= 0 && age < 380 - distance * 9) {
        return character === " " ? "·" : symbols[(seed + tick) % symbols.length];
      }
    }
    if (character === " ") return character;
    const settle = 300 + (columns - x) * 6 + y * 75 + seed % 390;
    if (elapsed >= settle) return character;
    return symbols[(seed + tick) % symbols.length];
  }).join("")).join("\n");
}
