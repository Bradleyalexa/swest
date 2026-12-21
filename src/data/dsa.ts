export type DsaPattern =
  | "Hash Set & Dict"
  | "Two Pointers (Kiri-Kanan)"
  | "Two Pointers (In-Place)"
  | "Sliding Window"
  | "Stack"
  | "Binary Search"
  | "Greedy & Practical Logic";

export type DsaDifficulty = "Easy" | "Easy-Med" | "Medium";

export interface DsaProblem {
  id: number;
  title: string;
  pattern: DsaPattern;
  difficulty: DsaDifficulty;
  prompt: string;
  example: string;
  hint: string;
  bruteTime: string;
  bruteSpace: string;
  bruteCode: string;
  bruteNote: string;
  optimalTime: string;
  optimalSpace: string;
  optimalCode: string;
  optimalNote: string;
  interviewerPitch: string;
  trace?: string;
}

export const DSA_PATTERNS: DsaPattern[] = [
  "Hash Set & Dict",
  "Two Pointers (Kiri-Kanan)",
  "Two Pointers (In-Place)",
  "Sliding Window",
  "Stack",
  "Binary Search",
  "Greedy & Practical Logic",
];

export const DSA_PROBLEMS: DsaProblem[] = [
  {
    id: 1,
    title: "Contains Duplicate",
    pattern: "Hash Set & Dict",
    difficulty: "Easy",
    prompt:
      "Diberikan list angka `nums`. Kembalikan `True` jika ada angka yang muncul minimal 2 kali, dan `False` jika semua angka unik.",
    example: "nums = [1, 2, 3, 1] -> True  |  [1, 2, 3, 4] -> False",
    hint: "Buat `seen = set()`. Cek `x in seen` di set hanya butuh O(1), cukup 1 kali loop.",
    bruteTime: "O(n²)",
    bruteSpace: "O(1)",
    bruteCode: `def contains_duplicate(nums):
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] == nums[j]:
                return True
    return False`,
    bruteNote: "Membandingkan setiap pasangan angka satu per satu dengan nested loop.",
    optimalTime: "O(n)",
    optimalSpace: "O(n)",
    optimalCode: `def contains_duplicate(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False`,
    optimalNote: "Lookup `x in seen` pada `set` berjalan O(1) rata-rata.",
    interviewerPitch:
      "Daripada cek 2 loop O(n²), saya pakai set untuk menyimpan angka yang sudah lewat agar cek duplikatnya O(1).",
  },
  {
    id: 2,
    title: "Two Sum",
    pattern: "Hash Set & Dict",
    difficulty: "Easy",
    prompt:
      "Diberikan list angka `nums` dan angka `target`. Cari indeks dari 2 angka yang jika dijumlahkan hasilnya sama dengan `target`.",
    example: "nums = [2, 7, 11, 15], target = 9 -> [0, 1]",
    hint: "Untuk setiap angka `x`, pasangan yang dicari adalah `butuh = target - x`. Simpan `{nilai: indeks}` di dict.",
    bruteTime: "O(n²)",
    bruteSpace: "O(1)",
    bruteCode: `def two_sum(nums, target):
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] + nums[j] == target:
                return [i, j]`,
    bruteNote: "Mencoba semua kemungkinan pasangan `(i, j)`.",
    optimalTime: "O(n)",
    optimalSpace: "O(n)",
    optimalCode: `def two_sum(nums, target):
    seen = {}  # {nilai: indeks}
    for i, x in enumerate(nums):
        butuh = target - x
        if butuh in seen:
            return [seen[butuh], i]
        seen[x] = i`,
    optimalNote: "Simpan `{nilai: indeks}` agar pencarian komplemen `target - x` instan O(1).",
    interviewerPitch:
      "Saya simpan angka yang sudah dilewati beserta indeksnya di dict, lalu cek apakah `target - x` sudah ada.",
  },
  {
    id: 3,
    title: "Valid Anagram",
    pattern: "Hash Set & Dict",
    difficulty: "Easy",
    prompt:
      "Diberikan dua string `s` dan `t`. Kembalikan `True` jika `t` adalah anagram dari `s` (huruf dan frekuensi kemunculannya persis sama).",
    example: 's = "anagram", t = "nagaram" -> True  |  "rat", "car" -> False',
    hint: "Cek `len(s) != len(t)` dulu, lalu hitung frekuensi tiap huruf di `s` dengan `dict` dan kurangi saat membaca `t`.",
    bruteTime: "O(n log n)",
    bruteSpace: "O(n)",
    bruteCode: `def is_anagram(s, t):
    if len(s) != len(t):
        return False
    return sorted(s) == sorted(t)`,
    bruteNote: "Ringkas ditulis, tapi sorting memakan waktu O(n log n).",
    optimalTime: "O(n)",
    optimalSpace: "O(n)",
    optimalCode: `def is_anagram(s, t):
    if len(s) != len(t):
        return False
    count = {}
    for ch in s:
        count[ch] = count.get(ch, 0) + 1
    for ch in t:
        if count.get(ch, 0) == 0:
            return False
        count[ch] -= 1
    return True`,
    optimalNote: "Hitung frekuensi huruf di dict O(n) tanpa sorting.",
    interviewerPitch:
      "Sorting itu O(n log n), kita bisa turunkan jadi O(n) dengan menghitung frekuensi huruf pakai dict.",
  },
  {
    id: 4,
    title: "First Unique Character in a String",
    pattern: "Hash Set & Dict",
    difficulty: "Easy",
    prompt:
      "Cari indeks huruf pertama di string `s` yang hanya muncul tepat 1 kali. Jika tidak ada, kembalikan `-1`.",
    example: 's = "loveleetcode" -> 2 (huruf "v")  |  "aabb" -> -1',
    hint: "Loop 1 hitung frekuensi di `dict`. Loop 2 pakai `enumerate(s)` untuk mencari yang `count[ch] == 1`.",
    bruteTime: "O(n²)",
    bruteSpace: "O(1)",
    bruteCode: `def first_uniq(s):
    for i in range(len(s)):
        if s.count(s[i]) == 1:
            return i
    return -1`,
    bruteNote: "`s.count()` diam-diam melakukan loop penuh lagi di tiap iterasi.",
    optimalTime: "O(n)",
    optimalSpace: "O(n)",
    optimalCode: `def first_uniq(s):
    count = {}
    for ch in s:
        count[ch] = count.get(ch, 0) + 1
    for i, ch in enumerate(s):
        if count[ch] == 1:
            return i
    return -1`,
    optimalNote: "Dua kali pass linear O(n): hitung frekuensi lalu cari indeks pertama bernilai 1.",
    interviewerPitch:
      "Saya hitung frekuensi tiap huruf dalam 1 pass pakai dict, lalu pass kedua pakai enumerate untuk mengembalikan indeks pertama yang frekuensinya 1.",
  },
  {
    id: 5,
    title: "Contains Duplicate II (Jarak ≤ k)",
    pattern: "Hash Set & Dict",
    difficulty: "Easy",
    prompt:
      "Kembalikan `True` jika ada dua angka sama pada indeks `i` dan `j` dengan jarak `abs(i - j) <= k`.",
    example: "nums = [1, 2, 3, 1], k = 3 -> True  |  [1, 2, 3, 1, 2, 3], k = 2 -> False",
    hint: "Kembaran Two Sum! Simpan `{nilai: indeks_terakhir}` di dict. Jika `x in seen` dan `i - seen[x] <= k`, return `True`.",
    bruteTime: "O(n²)",
    bruteSpace: "O(1)",
    bruteCode: `def contains_nearby_dup(nums, k):
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] == nums[j] and j - i <= k:
                return True
    return False`,
    bruteNote: "Memeriksa semua pasangan indeks satu per satu.",
    optimalTime: "O(n)",
    optimalSpace: "O(n)",
    optimalCode: `def contains_nearby_dup(nums, k):
    seen = {}  # {nilai: indeks_terakhir}
    for i, x in enumerate(nums):
        if x in seen and i - seen[x] <= k:
            return True
        seen[x] = i
    return False`,
    optimalNote: "Selalu update `seen[x] = i` agar jarak yang dicek adalah kemunculan terdekat sebelumnya.",
    interviewerPitch:
      "Saya simpan indeks terakhir tiap angka di dict; saat ketemu lagi, cukup cek apakah `i - seen[x] <= k` dalam O(1).",
  },
  {
    id: 6,
    title: "Group Anagrams",
    pattern: "Hash Set & Dict",
    difficulty: "Medium",
    prompt:
      "Diberikan list kata `strs`. Kelompokkan kata-kata yang merupakan anagram satu sama lain ke dalam sub-list.",
    example: '["eat","tea","tan","ate","nat","bat"] -> [["eat","tea","ate"],["tan","nat"],["bat"]]',
    hint: "Semua kata anagram jika di-`sorted` menghasilkan string sama (mis. `'aet'`). Jadikan itu key di `dict`.",
    bruteTime: "O(n² · k)",
    bruteSpace: "O(n · k)",
    bruteCode: `# Membandingkan tiap kata dengan semua grup yang sudah ada satu per satu`,
    bruteNote: "Harus cek anagram ke setiap grup secara linear.",
    optimalTime: "O(n · k log k)",
    optimalSpace: "O(n · k)",
    optimalCode: `def group_anagrams(strs):
    groups = {}
    for word in strs:
        key = "".join(sorted(word))
        if key not in groups:
            groups[key] = []
        groups[key].append(word)
    return list(groups.values())`,
    optimalNote: "Canonical key `''.join(sorted(word))` langsung mengelompokkan semua anagram ke bucket yang sama.",
    interviewerPitch:
      "Semua anagram punya versi terurut yang identik, jadi saya jadikan hasil sort sebagai key di dict untuk mengelompokkan kata aslinya.",
    trace: '"eat" -> key "aet": ["eat"] | "tea" -> key "aet": ["eat", "tea"] | "tan" -> key "ant": ["tan"]',
  },
  {
    id: 7,
    title: "Word Occurrence (Frekuensi Kata)",
    pattern: "Hash Set & Dict",
    difficulty: "Easy",
    prompt:
      "Diberikan kalimat `text`. Hitung berapa kali setiap kata muncul (abaikan huruf besar/kecil) dan kembalikan sebagai `dict`.",
    example: '"Aku suka kopi dan aku suka teh" -> {"aku": 2, "suka": 2, "kopi": 1, "dan": 1, "teh": 1}',
    hint: "Gunakan `text.lower().split()`, lalu hitung frekuensi memakai `count.get(w, 0) + 1`.",
    bruteTime: "O(n²)",
    bruteSpace: "O(n)",
    bruteCode: `def word_count(text):
    words = text.lower().split()
    return {w: words.count(w) for w in words}`,
    bruteNote: "`words.count(w)` melakukan scan penuh untuk setiap kata.",
    optimalTime: "O(n)",
    optimalSpace: "O(n)",
    optimalCode: `def word_count(text):
    words = text.lower().split()
    count = {}
    for w in words:
        count[w] = count.get(w, 0) + 1
    return count`,
    optimalNote: "1 kali iterasi O(n) menggunakan `.get(w, 0) + 1` yang aman dari KeyError.",
    interviewerPitch:
      "Saya normalisasi lowercase, pecah per kata dengan `.split()`, lalu hitung frekuensi dalam 1 pass pakai dict.",
  },
  {
    id: 8,
    title: "Valid Palindrome",
    pattern: "Two Pointers (Kiri-Kanan)",
    difficulty: "Easy",
    prompt:
      "Cek apakah string `s` dibaca sama dari depan maupun belakang (abaikan spasi, tanda baca, dan huruf besar/kecil).",
    example: '"A man, a plan, a canal: Panama" -> True  |  "race a car" -> False',
    hint: "Taruh `left = 0`, `right = len(s) - 1`. Lewati karakter non-`isalnum()`, lalu bandingkan `.lower()`.",
    bruteTime: "O(n)",
    bruteSpace: "O(n)",
    bruteCode: `def is_palindrome(s):
    clean = ""
    for ch in s:
        if ch.isalnum():
            clean += ch.lower()
    return clean == clean[::-1]`,
    bruteNote: "Membuat string baru `clean` dan salinan terbaliknya (memori O(n)).",
    optimalTime: "O(n)",
    optimalSpace: "O(1)",
    optimalCode: `def is_palindrome(s):
    left, right = 0, len(s) - 1
    while left < right:
        while left < right and not s[left].isalnum():
            left += 1
        while left < right and not s[right].isalnum():
            right -= 1
        if s[left].lower() != s[right].lower():
            return False
        left += 1
        right -= 1
    return True`,
    optimalNote: "Bandingkan langsung dari dua ujung tanpa alokasi string baru — space O(1).",
    interviewerPitch:
      "Supaya memorinya O(1) tanpa bikin string baru, saya bandingkan langsung dari ujung kiri dan kanan pakai two pointers.",
  },
  {
    id: 9,
    title: "Two Sum II (List Sudah Terurut)",
    pattern: "Two Pointers (Kiri-Kanan)",
    difficulty: "Easy-Med",
    prompt:
      "List `numbers` sudah terurut menaik. Cari 2 indeks (1-indexed) yang jumlahnya sama dengan `target` tanpa memakai `dict`.",
    example: "numbers = [2, 7, 11, 15], target = 9 -> [1, 2]",
    hint: "Taruh `left = 0`, `right = n - 1`. Jika jumlah < target geser `left += 1`; jika > target geser `right -= 1`.",
    bruteTime: "O(n²)",
    bruteSpace: "O(1)",
    bruteCode: `def two_sum_sorted(numbers, target):
    n = len(numbers)
    for i in range(n):
        for j in range(i + 1, n):
            if numbers[i] + numbers[j] == target:
                return [i + 1, j + 1]`,
    bruteNote: "Tidak memanfaatkan fakta bahwa list sudah terurut.",
    optimalTime: "O(n)",
    optimalSpace: "O(1)",
    optimalCode: `def two_sum_sorted(numbers, target):
    left, right = 0, len(numbers) - 1
    while left < right:
        total = numbers[left] + numbers[right]
        if total == target:
            return [left + 1, right + 1]
        elif total < target:
            left += 1
        else:
            right -= 1`,
    optimalNote: "Memanfaatkan urutan array untuk memangkas memori dari O(n) menjadi O(1).",
    interviewerPitch:
      "Karena list sudah terurut, kita tidak butuh dict O(n) memori; cukup pakai two pointers kiri-kanan.",
  },
  {
    id: 10,
    title: "Squares of a Sorted Array",
    pattern: "Two Pointers (Kiri-Kanan)",
    difficulty: "Easy",
    prompt:
      "Diberikan list terurut `nums` (bisa mengandung angka negatif). Kembalikan list kuadrat tiap angka dalam keadaan terurut.",
    example: "nums = [-4, -1, 0, 3, 10] -> [0, 1, 9, 16, 100]",
    hint: "Hasil kuadrat terbesar pasti berasal dari ujung `left` (negatif besar) atau `right`. Bandingkan `abs()` lalu isi list hasil dari belakang!",
    bruteTime: "O(n log n)",
    bruteSpace: "O(n)",
    bruteCode: `def sorted_squares(nums):
    return sorted([x * x for x in nums])`,
    bruteNote: "Melakukan sorting ulang O(n log n).",
    optimalTime: "O(n)",
    optimalSpace: "O(n)",
    optimalCode: `def sorted_squares(nums):
    res = [0] * len(nums)
    left, right = 0, len(nums) - 1
    for pos in range(len(nums) - 1, -1, -1):
        if abs(nums[left]) > abs(nums[right]):
            res[pos] = nums[left] ** 2
            left += 1
        else:
            res[pos] = nums[right] ** 2
            right -= 1
    return res`,
    optimalNote: "Isi hasil dari indeks paling belakang dalam 1 lintasan O(n).",
    interviewerPitch:
      "Nilai kuadrat terbesar pasti ada di ujung kiri atau kanan; saya pakai two pointers untuk memilih yang absolutnya lebih besar lalu mengisi hasil dari belakang.",
  },
  {
    id: 11,
    title: "Container With Most Water",
    pattern: "Two Pointers (Kiri-Kanan)",
    difficulty: "Medium",
    prompt:
      "Diberikan list tinggi tiang `height`. Pilih 2 tiang agar air tertampung maksimal (`luas = (right - left) * min(h[left], h[right])`).",
    example: "height = [1, 8, 6, 2, 5, 4, 8, 3, 7] -> 49",
    hint: "Mulai dari lebar maksimal (`left=0, right=n-1`). Selalu geser tiang yang **lebih pendek** karena menggeser yang tinggi tidak mungkin menambah luas.",
    bruteTime: "O(n²)",
    bruteSpace: "O(1)",
    bruteCode: `def max_area(height):
    best = 0
    for i in range(len(height)):
        for j in range(i + 1, len(height)):
            luas = (j - i) * min(height[i], height[j])
            best = max(best, luas)
    return best`,
    bruteNote: "Mencoba semua pasangan tiang.",
    optimalTime: "O(n)",
    optimalSpace: "O(1)",
    optimalCode: `def max_area(height):
    left, right = 0, len(height) - 1
    best = 0
    while left < right:
        luas = (right - left) * min(height[left], height[right])
        best = max(best, luas)
        if height[left] < height[right]:
            left += 1
        else:
            right -= 1
    return best`,
    optimalNote: "Selalu majukan pointer tiang yang lebih pendek dalam 1 lintasan O(n).",
    interviewerPitch:
      "Luas dibatasi oleh tiang terpendek; dari dua ujung, saya selalu geser tiang yang lebih pendek untuk membuka peluang tinggi yang lebih besar.",
  },
  {
    id: 12,
    title: "Move Zeroes",
    pattern: "Two Pointers (In-Place)",
    difficulty: "Easy",
    prompt:
      "Pindahkan semua angka `0` ke belakang list `nums` secara in-place sambil mempertahankan urutan relatif angka selain `0`.",
    example: "nums = [0, 1, 0, 3, 12] -> [1, 3, 12, 0, 0]",
    hint: "Pakai pointer `pos = 0`. Setiap ketemu `nums[i] != 0`, swap `nums[pos], nums[i]` lalu `pos += 1`.",
    bruteTime: "O(n)",
    bruteSpace: "O(n)",
    bruteCode: `def move_zeroes(nums):
    res = [x for x in nums if x != 0]
    res.extend([0] * nums.count(0))
    nums[:] = res`,
    bruteNote: "Membuat list baru `res` sebesar O(n).",
    optimalTime: "O(n)",
    optimalSpace: "O(1)",
    optimalCode: `def move_zeroes(nums):
    pos = 0
    for i in range(len(nums)):
        if nums[i] != 0:
            nums[pos], nums[i] = nums[i], nums[pos]
            pos += 1`,
    optimalNote: "In-place swap langsung di list asli dengan memori konstan O(1).",
    interviewerPitch:
      "Saya pakai pointer `pos` untuk menukar angka bukan-nol ke depan secara in-place supaya memorinya O(1).",
  },
  {
    id: 13,
    title: "Sort Array By Parity",
    pattern: "Two Pointers (In-Place)",
    difficulty: "Easy",
    prompt:
      "Pindahkan semua angka genap ke depan list dan angka ganjil ke belakang secara in-place (urutan bebas).",
    example: "nums = [3, 1, 2, 4] -> [2, 4, 3, 1]",
    hint: "Kembaran persis Move Zeroes! Ganti syarat `nums[i] != 0` menjadi `nums[i] % 2 == 0`.",
    bruteTime: "O(n)",
    bruteSpace: "O(n)",
    bruteCode: `def sort_parity(nums):
    return [x for x in nums if x % 2 == 0] + [x for x in nums if x % 2 != 0]`,
    bruteNote: "Membuat dua list tambahan O(n).",
    optimalTime: "O(n)",
    optimalSpace: "O(1)",
    optimalCode: `def sort_parity(nums):
    pos = 0
    for i in range(len(nums)):
        if nums[i] % 2 == 0:
            nums[pos], nums[i] = nums[i], nums[pos]
            pos += 1
    return nums`,
    optimalNote: "Pola two pointers searah `pos & i` dengan ruang konstan O(1).",
    interviewerPitch:
      "Ini pola partisi in-place yang sama dengan Move Zeroes — tiap ketemu bilangan genap, swap ke posisi `pos` lalu majukan `pos`.",
  },
  {
    id: 14,
    title: "Remove Element",
    pattern: "Two Pointers (In-Place)",
    difficulty: "Easy",
    prompt:
      "Hapus semua kemunculan angka `val` secara in-place di `nums`, lalu kembalikan jumlah elemen tersisa (`pos`).",
    example: "nums = [3, 2, 2, 3], val = 3 -> 2 (depan jadi [2, 2, ...])",
    hint: "Karena `val` boleh dibuang, tidak perlu swap — cukup timpa `nums[pos] = nums[i]` saat `nums[i] != val` lalu `pos += 1`.",
    bruteTime: "O(n)",
    bruteSpace: "O(n)",
    bruteCode: `def remove_element(nums, val):
    res = [x for x in nums if x != val]
    nums[:len(res)] = res
    return len(res)`,
    bruteNote: "Membuat list sementara `res` sebesar O(n).",
    optimalTime: "O(n)",
    optimalSpace: "O(1)",
    optimalCode: `def remove_element(nums, val):
    pos = 0
    for i in range(len(nums)):
        if nums[i] != val:
            nums[pos] = nums[i]
            pos += 1
    return pos`,
    optimalNote: "Cukup overwrite posisi `pos` tanpa perlu swap.",
    interviewerPitch:
      "Saya pakai write-pointer `pos` untuk menimpa elemen selain `val` langsung di list asli dalam O(n) waktu dan O(1) ruang.",
  },
  {
    id: 15,
    title: "Remove Duplicates from Sorted Array II (Max 2x)",
    pattern: "Two Pointers (In-Place)",
    difficulty: "Medium",
    prompt:
      "List `nums` sudah terurut. Hapus duplikat secara in-place sehingga tiap angka boleh muncul maksimal 2 kali, kembalikan panjang barunya.",
    example: "nums = [1, 1, 1, 2, 2, 3] -> 5 ([1, 1, 2, 2, 3])",
    hint: "Mulai `pos = 2` dan loop `i` dari `2`. Cek `nums[i] != nums[pos - 2]`!",
    bruteTime: "O(n)",
    bruteSpace: "O(n)",
    bruteCode: `def remove_dupes_2(nums):
    count, res = {}, []
    for x in nums:
        if count.get(x, 0) < 2:
            res.append(x)
            count[x] = count.get(x, 0) + 1
    nums[:len(res)] = res
    return len(res)`,
    bruteNote: "Memakai memori tambahan O(n) untuk `dict` dan `res`.",
    optimalTime: "O(n)",
    optimalSpace: "O(1)",
    optimalCode: `def remove_dupes_2(nums):
    if len(nums) <= 2:
        return len(nums)
    pos = 2
    for i in range(2, len(nums)):
        if nums[i] != nums[pos - 2]:
            nums[pos] = nums[i]
            pos += 1
    return pos`,
    optimalNote: "Cek 2 langkah ke belakang (`pos - 2`) menjamin maksimal 2 duplikat secara in-place.",
    interviewerPitch:
      "Karena terurut, jika `nums[i]` berbeda dari `nums[pos - 2]`, artinya angka itu belum muncul 2 kali di area hasil sehingga aman ditulis ke `pos`.",
  },
  {
    id: 16,
    title: "Maximum Sum Subarray of Size K",
    pattern: "Sliding Window",
    difficulty: "Easy",
    prompt:
      "Diberikan list `nums` dan angka `k`. Cari jumlah terbesar dari `k` angka yang bersebelahan (subarray tidak boleh di-sort!).",
    example: "nums = [2, 1, 5, 1, 3, 2], k = 3 -> 9 (dari [5, 1, 3])",
    hint: "Hitung `sum(nums[:k])` di awal. Saat jendela geser ke indeks `i`, cukup `+ nums[i] - nums[i - k]` (bukan `k - 1`!).",
    bruteTime: "O(n · k)",
    bruteSpace: "O(1)",
    bruteCode: `def max_sum_k(nums, k):
    best = float("-inf")
    for i in range(len(nums) - k + 1):
        best = max(best, sum(nums[i:i + k]))
    return best`,
    bruteNote: "Menjumlahkan ulang `k` elemen di setiap posisi jendela.",
    optimalTime: "O(n)",
    optimalSpace: "O(1)",
    optimalCode: `def max_sum_k(nums, k):
    window_sum = sum(nums[:k])
    best = window_sum
    for i in range(k, len(nums)):
        window_sum += nums[i] - nums[i - k]
        best = max(best, window_sum)
    return best`,
    optimalNote: "Geser jendela dalam O(1) tiap langkah: tambah elemen kanan baru, kurangi elemen kiri yang keluar.",
    interviewerPitch:
      "Daripada hitung ulang sum tiap geser, saya pakai sliding window: tambah 1 elemen masuk (`nums[i]`), kurangi 1 elemen keluar (`nums[i - k]`).",
  },
  {
    id: 17,
    title: "Simple Rate Limiter (Sliding Window Log)",
    pattern: "Sliding Window",
    difficulty: "Medium",
    prompt:
      "Buat class `RateLimiter(limit, window)` dengan method `allow(user_id, timestamp)` yang hanya mengizinkan maksimal `limit` request dalam `window` detik terakhir.",
    example: 'limit=2, window=10: allow("u1",1)->True, allow("u1",5)->True, allow("u1",8)->False, allow("u1",12)->True',
    hint: "Simpan list timestamp per `user_id` di dict. Setiap request masuk, buang timestamp lama yang `timestamp - t >= window`, lalu cek `len < limit`.",
    bruteTime: "O(n)",
    bruteSpace: "O(n)",
    bruteCode: `# Menyimpan seluruh histori tanpa pembersihan akan memboroskan memori`,
    bruteNote: "Tanpa membuang timestamp kedaluwarsa, list tumbuh tanpa batas.",
    optimalTime: "O(k) / O(1) amort.",
    optimalSpace: "O(u · limit)",
    optimalCode: `class RateLimiter:
    def __init__(self, limit, window):
        self.limit = limit
        self.window = window
        self.logs = {}

    def allow(self, user_id, timestamp):
        valid = [t for t in self.logs.get(user_id, []) if timestamp - t < self.window]
        self.logs[user_id] = valid
        if len(valid) < self.limit:
            self.logs[user_id].append(timestamp)
            return True
        return False`,
    optimalNote: "Untuk skala tinggi, bisa ganti list menjadi `collections.deque` dan `popleft()` timestamp kedaluwarsa dalam O(1) amortized.",
    interviewerPitch:
      "Saya simpan log timestamp per user di dict, evict timestamp di luar jendela waktu, lalu cek apakah sisa log masih di bawah limit.",
    trace: "t=1:[1] True -> t=5:[1,5] True -> t=8:[1,5] False -> t=12: buang 1, sisa [5] -> catat 12 -> True",
  },
  {
    id: 18,
    title: "Valid Parentheses",
    pattern: "Stack",
    difficulty: "Easy",
    prompt:
      "Diberikan string berisi `'('`, `')'`, `'{'`, `'}'`, `'['`, `']'`. Kembalikan `True` jika seluruh kurung dibuka dan ditutup dengan urutan benar.",
    example: '"()[]{}" -> True  |  "(]" -> False  |  "([)]" -> False',
    hint: "Kurung yang terakhir dibuka harus ditutup duluan (LIFO) → pakai `stack = []` + dict pasangan `{')': '(', ...}`.",
    bruteTime: "O(n²)",
    bruteSpace: "O(n)",
    bruteCode: `def is_valid(s):
    while "()" in s or "[]" in s or "{}" in s:
        s = s.replace("()", "").replace("[]", "").replace("{}", "")
    return s == ""`,
    bruteNote: "Berulang kali memindai dan mengganti string dari awal.",
    optimalTime: "O(n)",
    optimalSpace: "O(n)",
    optimalCode: `def is_valid(s):
    stack = []
    pairs = {")": "(", "]": "[", "}": "{"}
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return not stack`,
    optimalNote: "Di akhir wajib `return not stack` untuk menangkap kasus kurung buka berlebih seperti `'((('`.",
    interviewerPitch:
      "Karena kurung yang terakhir dibuka harus ditutup duluan (LIFO), struktur yang paling pas adalah stack.",
  },
  {
    id: 19,
    title: "Binary Search & Search Insert Position",
    pattern: "Binary Search",
    difficulty: "Easy",
    prompt:
      "Diberikan list terurut `nums` dan `target`. Kembalikan indeks `target` jika ada; untuk variasi Insert Position, kembalikan indeks tempat ia harus disisipkan jika tidak ada.",
    example: "nums = [1, 3, 5, 6], target = 5 -> 2  |  target = 2 -> insert di indeks 1",
    hint: "Pakai `while left <= right:` agar elemen terakhir tetap dicek. Jika tidak ketemu, return `-1` (search biasa) atau `return left` (insert position)!",
    bruteTime: "O(n)",
    bruteSpace: "O(1)",
    bruteCode: `def search(nums, target):
    for i, x in enumerate(nums):
        if x == target:
            return i
    return -1`,
    bruteNote: "Linear scan O(n), tidak memanfaatkan data terurut.",
    optimalTime: "O(log n)",
    optimalSpace: "O(1)",
    optimalCode: `def search_insert(nums, target):
    left, right = 0, len(nums) - 1
    while left <= right:
        mid = (left + right) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return left  # ganti jadi -1 untuk binary search biasa`,
    optimalNote: "Membuang separuh ruang pencarian di setiap iterasi — 1 juta data cukup ~20 langkah.",
    interviewerPitch:
      "Karena list sudah terurut, saya pakai binary search O(log n); saat loop habis tanpa ketemu, `left` otomatis berhenti tepat di posisi sisipnya.",
  },
  {
    id: 20,
    title: "Best Time to Buy and Sell Stock",
    pattern: "Greedy & Practical Logic",
    difficulty: "Easy",
    prompt:
      "Diberikan list harga saham harian `prices`. Pilih 1 hari beli dan 1 hari setelahnya untuk jual agar untung maksimal (0 jika tidak bisa untung).",
    example: "prices = [7, 1, 5, 3, 6, 4] -> 5 (beli 1, jual 6)",
    hint: "Simpan `min_price = float('inf')` dan `max_profit = 0`. Di tiap hari, update `min_price` atau hitung `price - min_price`.",
    bruteTime: "O(n²)",
    bruteSpace: "O(1)",
    bruteCode: `def max_profit(prices):
    best = 0
    for i in range(len(prices)):
        for j in range(i + 1, len(prices)):
            best = max(best, prices[j] - prices[i])
    return best`,
    bruteNote: "Mencoba semua pasangan hari beli `i` dan jual `j`.",
    optimalTime: "O(n)",
    optimalSpace: "O(1)",
    optimalCode: `def max_profit(prices):
    min_price = float("inf")
    best = 0
    for price in prices:
        if price < min_price:
            min_price = price
        else:
            best = max(best, price - min_price)
    return best`,
    optimalNote: "1 kali pass O(n) dengan cukup mengingat harga terendah sejauh ini.",
    interviewerPitch:
      "Saya cukup simpan `min_price` termurah yang pernah ditemui sambil jalan 1 loop untuk menghitung profit maksimal jika dijual hari ini.",
  },
  {
    id: 21,
    title: "Second Largest Unique & Cek Bilangan Prima",
    pattern: "Greedy & Practical Logic",
    difficulty: "Easy",
    prompt:
      "Dua soal klasik interview praktis: (1) Cari nilai terbesar kedua yang unik di list (hati-hati `[5, 5, 3] -> 3`), dan (2) Cek bilangan prima dalam O(√n).",
    example: "second_largest([5, 5, 3]) -> 3  |  is_prime(101) -> True",
    hint: "Untuk 2nd largest pakai `first, second = float('-inf'), float('-inf')` + syarat `x != first`. Untuk prima cek sampai `i * i <= n` dan taruh `return True` DI LUAR loop!",
    bruteTime: "O(n log n) / O(n)",
    bruteSpace: "O(n) / O(1)",
    bruteCode: `# Jebakan umum is_prime:
def is_prime_buggy(n):
    for i in range(2, n):
        if n % i == 0:
            return False
        return True  # ❌ BUG! Langsung return di i=2!`,
    bruteNote: "Menaruh `return True` di dalam loop membuat semua bilangan ganjil (seperti 9) dianggap prima!",
    optimalTime: "O(n) / O(√n)",
    optimalSpace: "O(1)",
    optimalCode: `def second_largest(nums):
    first = second = float("-inf")
    for x in nums:
        if x > first:
            second, first = first, x
        elif x > second and x != first:
            second = x
    return None if second == float("-inf") else second

def is_prime(n):
    if n <= 1:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False
        i += 1
    return True`,
    optimalNote: "Faktor pembagi selalu berpasangan, jadi cukup cek sampai √n (`i * i <= n`).",
    interviewerPitch:
      "Untuk second largest saya jaga syarat `x != first` agar duplikat nilai terbesar tidak menimpa juara kedua; untuk prima cukup cek pembagi sampai √n.",
  },
  {
    id: 22,
    title: "Fibonacci Iteratif & FizzBuzz",
    pattern: "Greedy & Practical Logic",
    difficulty: "Easy",
    prompt:
      "Dua soal pemanasan wajib: (1) Fibonacci ke-n dalam O(n) waktu & O(1) ruang tanpa rekursi lambat O(2ⁿ), dan (2) FizzBuzz dengan urutan kondisi yang benar.",
    example: "fib(6) -> 8  |  fizzbuzz(5) -> [1, 2, 'Fizz', 4, 'Buzz']",
    hint: "Fibonacci: geser 2 variabel `a, b = b, a + b`. FizzBuzz: wajib cek `% 3 == 0 and % 5 == 0` PALING ATAS!",
    bruteTime: "O(2ⁿ)",
    bruteSpace: "O(n)",
    bruteCode: `def fib_recursive(n):
    if n <= 1:
        return n
    return fib_recursive(n - 1) + fib_recursive(n - 2)`,
    bruteNote: "Rekursi polos menghitung sub-masalah berulang kali secara eksponensial O(2ⁿ).",
    optimalTime: "O(n)",
    optimalSpace: "O(1)",
    optimalCode: `def fib(n):
    if n <= 1:
        return n
    a, b = 0, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b`,
    optimalNote: "Bottom-up iteratif hanya butuh 2 variabel — O(n) waktu dan O(1) memori.",
    interviewerPitch:
      "Rekursi Fibonacci polos itu O(2ⁿ); dengan menggeser 2 variabel `a, b` secara iteratif, kita turunkan ke O(n) waktu dan O(1) ruang.",
    trace: "n=5: (0,1) -> (1,1) -> (1,2) -> (2,3) -> (3,5) -> return 5",
  },
];
