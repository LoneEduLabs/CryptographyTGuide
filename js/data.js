/* ==========================================================================================
   COURSE DATA  -  every unit, chapter, topic and guide section lives in this file.
   The app (sidebar, pages, prev/next, summary) is built from it, so to add content you only edit this file
   (and, only if a section needs a new animation, add it to js/sims-*.js).

   unit.chapters[].topics[].sections[]  ->  one guide section = text (concept / example / scenario) + one animation.

   section fields
     tab        short label for the tab above the guide
     heading    (optional) heading shown above the text, exactly as in the guide
     concept    the explanation.  **word** makes a bold key term
     example    the "Example" text
     scenario   the "Scenario" text
     sim        id of an animation from js/sims-*.js. Either 'caesar' or { id:'caesar', message:'HELLO', shift:3 }
                (the extra fields are passed to the animation as parameters)
     image      (optional) path of a picture to show instead of an animation
   ========================================================================================== */
window.COURSE = {
  units: [
    {
      id: 'u2',
      number: 2,
      title: 'Cryptography',
      chapters: [
        {
          id: 'c1',
          number: 1,
          title: 'Foundations of Cryptography and Symmetric Encryption',
          hero: 'assets/hero.jpg',
          summaryArt: 'assets/summary-art.jpg',
          intro: [
            'Chapter 1 introduces the foundations of cryptography and symmetric encryption. It covers plaintext, ciphertext, keys, the Caesar cipher, the cipher wheel, the basics of encryption and decryption, block and stream ciphers, password-based file encryption, key derivation and salt, and shows how cryptography protects confidentiality, integrity, and authentication.',
            'The chapter explains how simple ciphers work, why a brute-force attack breaks them, and how key length and symmetric encryption lead to modern ciphers such as AES.',
            'By the end, learners will be able to apply and break a Caesar cipher, explain encryption and decryption, and describe why strong keys protect data.'
          ],

          topics: [
            /* ---------------------------------------------------------------- 2.1.1 */
            {
              id: '2.1.1',
              code: '2.1.1',
              title: 'Introduction to Cryptography',
              heading: '2.1.1 INTRODUCTION TO CRYPTOGRAPHY',
              icon: 'lock',
              tone: 'blue',
              sections: [
                {
                  tab: 'Introduction to Cryptography',
                  concept: '**Cryptography** is the science of protecting information by changing readable data (plaintext) into a secret form (**ciphertext**). It uses **encryption** to hide data and **decryption** to restore it, so only people with the right key can read it.',
                  example: 'The word "HELLO" is changed into "KHOOR" using a secret rule. A spy who does not know the rule cannot understand it.',
                  scenario: 'Sami pays for a laptop online. His phone encrypts the card number before sending it. A hacker on public Wi-Fi captures the data but sees only unreadable text. The bank decrypts it with the secret key and approves the payment.',
                  sim: 'payment'
                },
                {
                  tab: 'Goals of Cryptography',
                  heading: 'Goals of Cryptography',
                  concept: 'The goals of cryptography are the security services it gives: **confidentiality** (only the right people can read data), **integrity** (data is not changed), **authentication** (proof of who sent it) and **non-repudiation** (the sender cannot deny sending it).',
                  example: 'A banking app hides your balance, warns you if an amount is changed, and checks your login.',
                  scenario: 'An employee emails a signed contract to a client. Encryption hides the content, a hash shows that nothing was altered, and the digital signature proves who sent it, so the sender cannot deny it later.',
                  sim: 'contract'
                }
              ]
            },

            /* ---------------------------------------------------------------- 2.1.2 */
            {
              id: '2.1.2',
              code: '2.1.2',
              title: 'Caesar Cipher and Cipher Wheel',
              heading: '2.1.2 CAESAR CIPHER AND CIPHER WHEEL',
              icon: 'repeat',
              tone: 'green',
              sections: [
                {
                  tab: 'Caesar Cipher and Cipher Wheel',
                  concept: 'The **Caesar Cipher** is a simple **substitution cipher** that replaces every letter with another letter a fixed number of places down the alphabet. This fixed number is the **key**, and a **cipher wheel** helps to apply it by hand.',
                  example: 'With a shift of 3, A becomes D, B becomes E, and HELLO becomes KHOOR. To decrypt, shift every letter back by 3.',
                  scenario: 'Two friends agree on the shift 3 before class. One writes HELLO, shifts each letter, and passes the note KHOOR. The other friend shifts every letter back by 3 and reads the message.',
                  sim: { id: 'caesar', message: 'HELLO', shift: 3 }
                },
                {
                  tab: 'Cipher Wheel',
                  heading: 'Cipher Wheel',
                  concept: 'A **cipher wheel** is a tool with two rotating rings of letters: the outer ring holds **plaintext** and the inner ring holds **ciphertext**. Turning the inner ring sets the **shift key**.',
                  example: 'Turn the wheel until outer A meets inner D. Now C on the outer ring gives F on the inner ring.',
                  scenario: 'Adam and Leo share the key 3 and each has a paper wheel. Adam encrypts CAT as FDW and sends it. Leo uses his wheel in reverse to decrypt FDW back to CAT.',
                  sim: { id: 'wheel', message: 'CAT', shift: 3 }
                },
                {
                  tab: 'Breaking the Caesar Cipher',
                  heading: 'Breaking the Caesar Cipher',
                  concept: 'A **brute-force attack** tries every possible key until the message makes sense. The Caesar cipher has a tiny **key space** of only 25 keys, so **cryptanalysis** can break it very quickly.',
                  example: 'Trying each shift on KHOOR gives JGNNQ, IFMMP, and then HELLO, which is a real word.',
                  scenario: 'Evan intercepts the note KHOOR but does not know the key. He tests all 25 shifts in a few seconds, finds HELLO at shift 3, and reads the secret message. Because of this weakness, modern systems use stronger ciphers.',
                  sim: { id: 'bruteforce', cipher: 'KHOOR' }
                }
              ]
            },

            /* ---------------------------------------------------------------- 2.1.3 */
            {
              id: '2.1.3',
              code: '2.1.3',
              title: 'Encryption and Decryption Basics',
              heading: '2.1.3 ENCRYPTION AND DECRYPTION BASICS',
              icon: 'unlock',
              tone: 'purple',
              sections: [
                {
                  tab: 'Encryption and Decryption Basics',
                  concept: '**Encryption** converts plaintext into ciphertext using an **algorithm** and a **key**. **Decryption** is the reverse process, which turns ciphertext back into plaintext using the correct key.',
                  example: 'The plaintext "PAY 500" becomes the ciphertext "7F3A9C" and returns to "PAY 500" when decrypted with the key.',
                  scenario: 'Ali emails a salary report to HR. His mail app encrypts the file, so attackers on the internet see only ciphertext. The HR app decrypts it with the key and shows the original report.',
                  sim: 'salary'
                },
                {
                  tab: 'Symmetric Key Encryption',
                  heading: 'Symmetric Key Encryption',
                  concept: '**Symmetric encryption** uses the same **secret key** to encrypt and decrypt data. It is fast and works well for large files, such as with **AES**, but the key must be shared safely, which is called the **key distribution** problem.',
                  example: 'Two friends share one house key. Both can lock and unlock the same door.',
                  scenario: 'Two company offices exchange backups every night. They first share an AES key in a secure way, then encrypt each file before sending. Attackers on the network cannot read it, and the receiving office decrypts it with the same key.',
                  sim: 'symmetric'
                },
                {
                  tab: 'Key Length and Strength',
                  heading: 'Key Length and Strength',
                  concept: '**Key length** is the size of a key in bits. A longer key gives more possible combinations, so a **brute-force attack** takes far longer. Strong systems use **AES-256**, while old **DES** is weak.',
                  example: 'A 4-digit PIN has 10,000 combinations, but an 8-digit PIN has 100,000,000.',
                  scenario: 'An audit finds old files protected by 56-bit DES. The security team re-encrypts them with AES-256 and changes keys regularly, which makes brute-force guessing impractical.',
                  sim: 'keylength'
                }
              ]
            },
            /* ---------------------------------------------------------------- 2.1.4 */
            {
              id: '2.1.4',
              code: '2.1.4',
              title: 'Symmetric Key Cryptography',
              heading: '2.1.4 SYMMETRIC KEY CRYPTOGRAPHY',
              icon: 'key',
              tone: 'orange',
              sections: [
                {
                  tab: 'Symmetric Key Cryptography',
                  concept: '**Symmetric key cryptography** uses one **secret key** for both encryption and decryption. Both sides must know the same key, and algorithms such as **AES** make it fast and secure.',
                  example: 'A house key locks and unlocks the same door, and anyone with a copy can do both.',
                  scenario: 'Ravi wants to send Malik a private message. They share a secret key in advance. Ravi encrypts the message with it, a hacker on the network sees only **ciphertext**, and Malik decrypts it with the same key.',
                  sim: 'symkey'
                },
                {
                  tab: 'Block and Stream Ciphers',
                  heading: 'Block and Stream Ciphers',
                  concept: 'A **block cipher** such as AES encrypts data in fixed-size blocks, while a **stream cipher** such as ChaCha20 encrypts data bit by bit using a key stream. Block ciphers use a **mode of operation** such as GCM.',
                  example: 'A block cipher is like locking one parcel box at a time, and a stream cipher is like scrambling a live talk word by word.',
                  scenario: 'A messaging app protects a live video call with a stream cipher because data arrives continuously. It protects a shared file with a block cipher: the file is split into 128-bit blocks and each block is encrypted with AES.',
                  sim: 'blockstream'
                }
              ]
            },

            /* ---------------------------------------------------------------- 2.1.5 */
            {
              id: '2.1.5',
              code: '2.1.5',
              title: 'File Encryption Using Passwords',
              heading: '2.1.5 FILE ENCRYPTION USING PASSWORDS',
              icon: 'filelock',
              tone: 'blue',
              sections: [
                {
                  tab: 'File Encryption Using Passwords',
                  concept: '**File encryption** with a **password** protects a file so that only people who know the password can open it. The password is turned into an **encryption key** before the file is locked.',
                  example: 'A zip file with a password is like a locked briefcase, and the password is the code that opens it.',
                  scenario: 'Faisal must email a salary file to his accountant. He sets a strong password, and the tool derives a key and encrypts the file with **AES-256**. He shares the password by phone, and the accountant uses it to decrypt the file.',
                  sim: 'filepwd'
                },
                {
                  tab: 'Key Derivation and Salt',
                  heading: 'Key Derivation and Salt',
                  concept: 'A **key derivation function** such as **PBKDF2** turns a password into a strong key by hashing it many times. A **salt** is random data added to the password so the same password never gives the same key.',
                  example: 'Adding a pinch of salt changes the taste of a dish, and adding a salt to a password changes the key.',
                  scenario: 'Ravi and Malik both choose the password Sunny123. The tool adds a different random salt for each user and runs 100,000 rounds. Their final keys are completely different, so cracking one does not reveal the other.',
                  sim: 'salt'
                },
                {
                  tab: 'Strong Passwords and Brute Force',
                  heading: 'Strong Passwords and Brute Force',
                  concept: 'A **brute force attack** tries every possible password until one works. A **strong password** is long, random and unique, so the number of guesses becomes huge. A **passphrase** of random words is easy to remember and hard to crack.',
                  example: 'A 3-digit bike lock opens within 1,000 tries, but a 12-digit lock needs a trillion tries.',
                  scenario: 'An attacker steals an encrypted file and tests billions of guesses per second. A common password fails at once, an 8-character one lasts days, and a 12-character random password or a 6-word passphrase would take hundreds of thousands of years.',
                  sim: 'crack'
                }
              ]
            },

            /* ---------------------------------------------------------------- 2.1.6 */
            {
              id: '2.1.6',
              code: '2.1.6',
              title: 'Symmetric Encryption Review',
              heading: '2.1.6 SYMMETRIC ENCRYPTION REVIEW',
              icon: 'shieldcheck',
              tone: 'purple',
              sections: [
                {
                  tab: 'Symmetric Encryption Review',
                  concept: '**Symmetric encryption** uses one shared **key** for fast and strong protection of **data at rest** and **data in transit**. It is used in disk encryption, Wi-Fi security, VPNs, and secure messaging.',
                  example: 'A shared locker key lets a whole team store and collect files from the same locker.',
                  scenario: 'A company protects its laptop disks, office Wi-Fi, cloud backups and chat app. Each system uses AES with a shared secret key, so stolen disks, sniffed Wi-Fi traffic and leaked backups stay unreadable.',
                  sim: 'hub'
                },
                {
                  tab: 'Strengths and Limits',
                  heading: 'Strengths and Limits',
                  concept: 'Symmetric encryption is **fast** and efficient for large data, but it has a **key distribution** problem. Every pair of users needs its own key, so **key management** becomes hard as the group grows.',
                  example: 'Two friends need 1 key, but 5 friends need 10 keys, because every pair needs its own.',
                  scenario: 'A company grows from 5 to 100 employees. If every pair needs a private key, it must manage 4,950 keys. This is why symmetric keys are often shared safely using public key cryptography.',
                  sim: 'keycount'
                },
                {
                  tab: 'Algorithms and Key Sizes',
                  heading: 'Algorithms and Key Sizes',
                  concept: '**DES** is old and broken, **3DES** is being retired, and **AES** with 128, 192 or 256-bit keys is today\'s standard. A longer **key size** means more possible keys and stronger protection.',
                  example: 'Adding just one bit to a key doubles the number of possible keys.',
                  scenario: 'A bank\'s security officer chooses an algorithm. DES is rejected because its 56-bit key is weak, 3DES is retiring, so AES-256 is selected for data and ChaCha20 for the mobile app.',
                  sim: 'algos'
                }
              ]
            }
          ],

          /* ------------------------------------------------------------------ chapter summary page */
          summary: {
            title: 'CHAPTER SUMMARY',
            takeaway: 'Strong algorithm + long secret key + safe key sharing = secure data',
            takeaway2: 'Fast shared keys stay strong only if the key is kept safe',
            groups: [
              {
                topic: '2.1.1',
                cards: [
                  { icon: 'lock', tone: 'blue', title: 'Cryptography', text: 'Hides data so only the right people can read it.', go: '2.1.1/0' },
                  { icon: 'filelock', tone: 'green', title: 'Plaintext & Ciphertext', text: 'Readable text becomes unreadable ciphertext.', go: '2.1.1/0' },
                  { icon: 'key', tone: 'orange', title: 'Secret Key', text: 'A secret value that locks and unlocks data.', go: '2.1.1/0' },
                  { icon: 'shieldcheck', tone: 'purple', title: 'Goals of Cryptography', text: 'Confidentiality, integrity, authentication.', go: '2.1.1/1' }
                ]
              },
              {
                topic: '2.1.2',
                cards: [
                  { icon: 'repeat', tone: 'blue', title: 'Caesar Cipher', text: 'Shifts each letter by a fixed key: HELLO becomes KHOOR.', go: '2.1.2/0' },
                  { icon: 'refresh', tone: 'green', title: 'Cipher Wheel', text: 'Two rotating rings apply the shift quickly by hand.', go: '2.1.2/1' },
                  { icon: 'search', tone: 'red', title: 'Breaking the Caesar Cipher', text: 'Only 25 keys, so every shift can be tested fast.', go: '2.1.2/2' }
                ]
              },
              {
                topic: '2.1.3',
                cards: [
                  { icon: 'lock', tone: 'blue', title: 'Encryption', text: 'Algorithm and key turn plaintext into ciphertext.', go: '2.1.3/0' },
                  { icon: 'unlock', tone: 'green', title: 'Decryption', text: 'The correct key restores the plaintext.', go: '2.1.3/0' },
                  { icon: 'repeat', tone: 'orange', title: 'Symmetric Key Encryption', text: 'One shared secret key locks and unlocks: AES.', go: '2.1.3/1' },
                  { icon: 'ruler', tone: 'purple', title: 'Key Length & Strength', text: 'Longer keys such as AES-256 resist brute force.', go: '2.1.3/2' }
                ]
              },
              {
                topic: '2.1.4',
                cards: [
                  { icon: 'key', tone: 'blue', title: 'Secret Key', text: 'One shared key locks and unlocks the data.', go: '2.1.4/0' },
                  { icon: 'layers', tone: 'green', title: 'Block Cipher', text: 'AES encrypts fixed 128-bit blocks.', go: '2.1.4/1' },
                  { icon: 'waves', tone: 'orange', title: 'Stream Cipher', text: 'ChaCha20 encrypts data bit by bit.', go: '2.1.4/1' },
                  { icon: 'bolt', tone: 'purple', title: 'Fast and Strong', text: 'Best for large files and live traffic.', go: '2.1.4/0' }
                ]
              },
              {
                topic: '2.1.5',
                cards: [
                  { icon: 'password', tone: 'blue', title: 'Strong Passphrase', text: 'Long, random and unique resists brute force.', go: '2.1.5/2' },
                  { icon: 'gear', tone: 'green', title: 'Key Derivation', text: 'PBKDF2 turns a password into a strong key.', go: '2.1.5/1' },
                  { icon: 'dice', tone: 'orange', title: 'Salt', text: 'Random data makes every key different.', go: '2.1.5/1' }
                ]
              },
              {
                topic: '2.1.6',
                cards: [
                  { icon: 'harddrive', tone: 'blue', title: 'Data at Rest', text: 'Disk, backup and file encryption use AES.', go: '2.1.6/0' },
                  { icon: 'users', tone: 'green', title: 'Key Management', text: 'Keys needed grow as n(n-1)/2 for n users.', go: '2.1.6/1' },
                  { icon: 'shieldcheck', tone: 'purple', title: 'Right Algorithm', text: 'Choose AES-256; avoid DES and 3DES.', go: '2.1.6/2' }
                ]
              }
            ]
          }
        }
      ]
    }
  ]
};
