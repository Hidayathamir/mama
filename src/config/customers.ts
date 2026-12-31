// What a customer may ask for while Mama sells. Answering is always optional.
export const serviceRules = {
  // The first day already teaches enough.
  fromDay:2,
  // Portions sold before each request of the day.
  after:[1,4],
  // Game minutes before the customer stops waiting. Nothing is lost then.
  patience:30,
  tip:1000
}
export type Wish = {icon:string, label:string, ask:string}
export type Product = 'kue'|'nasi'
export const wishes:Record<Product,readonly Wish[]> = {
  kue:[
    {icon:'🥥',label:'Tambah kelapa',ask:'Kelapanya yang banyak, ya, Bu.'},
    {icon:'🍃',label:'Bungkus daun',ask:'Dibungkus daun saja, Bu.'},
    {icon:'♨️',label:'Yang hangat',ask:'Ada yang masih hangat, Bu?'},
    {icon:'🔪',label:'Potong kecil',ask:'Tolong dipotong kecil-kecil, Bu.'}
  ],
  nasi:[
    {icon:'🌶️',label:'Sambal banyak',ask:'Sambalnya yang banyak, Bu!'},
    {icon:'🥚',label:'Tambah telur',ask:'Pakai telur, ya, Bu.'},
    {icon:'🥒',label:'Timun saja',ask:'Jangan pedas, Bu. Timun saja.'},
    {icon:'🍃',label:'Bungkus daun',ask:'Dibungkus daun, ya, Bu.'}
  ]
}
// Each regular always likes the same thing: a wish number for each product.
export const regulars:readonly ({name:string, usual:string} & Record<Product,number>)[] = [
  {name:'Bu Sari',usual:'Seperti biasa, ya, Bu.',kue:1,nasi:0},
  {name:'Pak Joko',usual:'Yang biasa, Bu. Masih ingat?',kue:2,nasi:1},
  {name:'Dina',usual:'Bu, aku yang seperti kemarin!',kue:0,nasi:2},
  {name:'Pak RT',usual:'Biasa, Bu. Buat sarapan.',kue:3,nasi:3}
]
