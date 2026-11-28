$(function () {
    // ==========================================
    // 1. Helper Format Mata Uang Rupiah
    // ==========================================
    const formatRupiah = (angka) => {
        return 'Rp ' + Number(angka).toLocaleString('id-ID');
    };

    // ==========================================
    // 2. Navigasi & Smooth Scrolling
    // ==========================================
    // Toggle menu hamburger di layar HP
    $('#burger').click(function () {
        const open = $('#menu').toggleClass('open').hasClass('open');
        $(this).attr('aria-expanded', open);
    });

    // Smooth scroll saat mengklik link menu
    $('a[href^="#"]').click(function (e) {
        const target = $($(this).attr('href'));
        if (target.length) {
            e.preventDefault();
            $('html, body').animate({
                scrollTop: target.offset().top - $('nav').outerHeight()
            }, 600);
            $('#menu').removeClass('open'); // Tutup menu mobile jika terbuka
        }
    });

    // ==========================================
    // 2b. Menu Aktif (scrollspy): menu menyala sesuai bagian yang sedang dilihat
    // ==========================================
    const spyIds = ['home', 'about', 'history', 'gallery', 'tickets'];

    function updateActiveMenu() {
        const y = $(window).scrollTop() + $('nav').outerHeight() + 120;
        let current = spyIds[0];
        spyIds.forEach(function (id) {
            if ($('#' + id).offset().top <= y) current = id;
        });
        $('#menu a').removeClass('active').removeAttr('aria-current');
        $('#menu a[href="#' + current + '"]').addClass('active').attr('aria-current', 'true');
    }

    $(window).on('scroll resize load', updateActiveMenu);
    updateActiveMenu();

    // ==========================================
    // 2c. Navbar Tetap Floating Pill (Shadow & Kontras Menguat Saat Scroll)
    // ==========================================
    const $nav = $('nav');
    function updateNavbarScroll() {
        if ($(window).scrollTop() > 30) {
            $nav.addClass('is-scrolled');
        } else {
            $nav.removeClass('is-scrolled');
        }
    }

    $(window).on('scroll resize load', updateNavbarScroll);
    updateNavbarScroll();

    // ==========================================
    // 3. Animasi Timeline History Saat Scroll
    // ==========================================
    function revealTimeline() {
        $('.it').each(function () {
            const triggerBottom = $(window).scrollTop() + $(window).height() - 60;
            if ($(this).offset().top < triggerBottom) {
                $(this).addClass('show');
            }
        });
    }

    $(window).on('scroll load', revealTimeline);
    revealTimeline();

    // ==========================================
    // 4. Galeri Carousel Coverflow & Lightbox Popup
    // ==========================================
    let currentFilter = 'all';
    let currentGalIndex = 0;

    function getFilteredCards() {
        const $all = $('.gal-card');
        if (currentFilter === 'all') return $all;
        return $all.filter(function () {
            return $(this).data('cat') === currentFilter;
        });
    }

    function renderGalleryCarousel() {
        const $all = $('.gal-card');
        const $visible = getFilteredCards();
        const total = $visible.length;

        $all.removeClass('is-center is-prev is-next is-prev-2 is-next-2 is-hidden');

        if (total === 0) return;
        currentGalIndex = ((currentGalIndex % total) + total) % total;

        const prevIdx = (currentGalIndex - 1 + total) % total;
        const nextIdx = (currentGalIndex + 1) % total;
        const prev2Idx = (currentGalIndex - 2 + total) % total;
        const next2Idx = (currentGalIndex + 2) % total;

        $all.addClass('is-hidden');

        $visible.each(function (i) {
            const $card = $(this);
            $card.removeClass('is-hidden');
            if (i === currentGalIndex) {
                $card.addClass('is-center');
            } else if (total > 1 && i === prevIdx) {
                $card.addClass('is-prev');
            } else if (total > 1 && i === nextIdx) {
                $card.addClass('is-next');
            } else if (total >= 5 && i === prev2Idx) {
                $card.addClass('is-prev-2');
            } else if (total >= 5 && i === next2Idx) {
                $card.addClass('is-next-2');
            } else {
                $card.addClass('is-hidden');
            }
        });
    }

    // Inisialisasi posisi awal carousel
    renderGalleryCarousel();

    // Klik panah kiri / kanan
    $('#galPrev').click(function () {
        currentGalIndex--;
        renderGalleryCarousel();
    });

    $('#galNext').click(function () {
        currentGalIndex++;
        renderGalleryCarousel();
    });

    // Klik kartu: jika tengah -> buka Lightbox, jika samping -> geser ke tengah
    $('.gal-card').click(function () {
        if ($(this).hasClass('is-center')) {
            const imgSrc = $(this).find('img').attr('src');
            $('#lb img').attr('src', imgSrc);
            $('#lb').css('display', 'flex').hide().fadeIn(200);
        } else if (!$(this).hasClass('is-hidden')) {
            const $visible = getFilteredCards();
            currentGalIndex = $visible.index(this);
            renderGalleryCarousel();
        }
    });

    // Dukungan geser (swipe / drag) di HP maupun mouse
    let galStartX = 0;
    let galDragging = false;
    $('#galStage').on('mousedown touchstart', function (e) {
        galDragging = true;
        galStartX = e.pageX || (e.originalEvent.touches && e.originalEvent.touches[0].pageX) || 0;
    }).on('mouseup touchend', function (e) {
        if (!galDragging) return;
        galDragging = false;
        const endX = e.pageX || (e.originalEvent.changedTouches && e.originalEvent.changedTouches[0].pageX) || galStartX;
        const diff = endX - galStartX;
        if (diff > 45) {
            currentGalIndex--;
            renderGalleryCarousel();
        } else if (diff < -45) {
            currentGalIndex++;
            renderGalleryCarousel();
        }
    });

    // Tutup lightbox saat diklik
    $('#lb').click(function () {
        $(this).fadeOut(150);
    });

    // Tutup dengan klik area gelap atau tombol Escape
    $('#modal').click(function (e) { if (e.target === this) $(this).hide(); });
    $(document).on('keydown', function (e) {
        if (e.key === 'Escape') { $('#modal').hide(); $('#lb').fadeOut(150); }
    });

    // Galeri bisa dibuka dengan keyboard (Tab lalu Enter)
    $('.gal-card').attr({ tabindex: 0, role: 'button' }).on('keydown', function (e) {
        if (e.key === 'Enter') $(this).click();
    });

    // Tutup modal umum saat tombol silang (x) diklik
    $('#modal .x').click(function () {
        $('#modal').hide();
    });

    // ==========================================
    // 6. Sistem Kalkulasi Tiket
    // ==========================================
    function getSelectedCategory() {
        return $('input[name="cat"]:checked');
    }

    function getPrice() {
        return +getSelectedCategory().closest('label').find('.price').val() || 0;
    }

    function calculateTotal() {
        const quantity = +$('#qty').val() || 0;
        const total = getPrice() * quantity;
        $('#tot').text(formatRupiah(total));
        return total;
    }

    // Pilih kategori: beri highlight pada kartu yang dipilih
    $('input[name="cat"]').on('change', function () {
        $('#tk label').removeClass('sel');
        $(this).closest('label').addClass('sel');
        calculateTotal();
    });

    // Mengisi harga pada kartu otomatis memilih kategori itu
    $('.price').on('focus input', function () {
        $(this).closest('label').find('input[name="cat"]').prop('checked', true).trigger('change');
    });

    $('#qty').on('input', calculateTotal);

    // Set tanggal minimal pemesanan = hari ini
    // tanggal lokal (toISOString memakai UTC, bisa mundur sehari di pagi hari WIB)
    const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    $('#dt').attr('min', today);

    // ==========================================
    // 7. Validasi & Submit Form Tiket
    // ==========================================
    function markError(el, message) {
        el.addClass('err').next('.em').text(message);
        return 1;
    }

    function clearError(el) {
        el.removeClass('err').next('.em').text('');
    }

    $('#bf').submit(function (e) {
        e.preventDefault();
        let errors = 0;

        // Reset semua status error sebelumnya
        $('#bf input, #bf select').each(function () {
            clearError($(this));
        });

        // 1. Validasi Nama
        if ($('#nm').val().trim().length < 3) {
            errors += markError($('#nm'), 'Nama minimal 3 karakter');
        }

        // 2. Validasi Nomor Telepon (format nomor Indonesia)
        const phoneClean = $('#ph').val().replace(/[\s-]/g, '');
        if (!/^(\+62|62|0)8[0-9]{8,12}$/.test(phoneClean)) {
            errors += markError($('#ph'), 'Nomor telepon tidak valid');
        }

        // 3. Validasi Email
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('#em').val())) {
            errors += markError($('#em'), 'Email tidak valid');
        }

        // 4. Validasi Tanggal
        if (!$('#dt').val() || $('#dt').val() < today) {
            errors += markError($('#dt'), 'Pilih tanggal hari ini atau setelahnya');
        }

        // 5. Validasi Jumlah Pengunjung
        const qty = +$('#qty').val();
        if (!qty || qty < 1) {
            errors += markError($('#qty'), 'Minimal 1 pengunjung');
        } else if (getSelectedCategory().val() === 'Rombongan' && qty < 10) {
            errors += markError($('#qty'), 'Rombongan minimal 10 orang');
        }

        // 6. Validasi Metode Pembayaran
        if (!$('#pay').val()) {
            errors += markError($('#pay'), 'Pilih metode pembayaran');
        }

        // Jika ada error, hentikan proses
        if (errors > 0) return;

        // Tampilkan Ringkasan Pesanan di Modal
        const totalHarga = calculateTotal();
        const safeName = $('<i>').text($('#nm').val()).html();

        $('#modal .box').html(`
            <h3>Ringkasan Pesanan</h3>
            <table>
                <tr><td>Nama</td><td>${safeName}</td></tr>
                <tr><td>Tanggal</td><td>${$('#dt').val()}</td></tr>
                <tr><td>Kategori</td><td>${getSelectedCategory().val()}</td></tr>
                <tr><td>Jumlah</td><td>${qty} × ${formatRupiah(getPrice())}</td></tr>
                <tr><td>Pembayaran</td><td>${$('#pay').val()}</td></tr>
                <tr><td><b>Total</b></td><td><b>${formatRupiah(totalHarga)}</b></td></tr>
            </table>
            <button class="btn" id="btn-confirm">Konfirmasi</button>
            <button class="btn o" id="btn-cancel">Ubah</button>
            <p class="sim">Simulasi: tidak ada pembayaran yang diproses.</p>
        `);

        $('#modal').css('display', 'flex');

        // Tombol Ubah / Batal
        $('#btn-cancel').click(function () {
            $('#modal').hide();
        });

        // Tombol Konfirmasi Pesanan -> Langsung Selesai (Tanpa Fitur Cetak/Print)
        $('#btn-confirm').click(function () {
            const invoiceNo = 'LSD-' + Date.now().toString().slice(-8);
            const safeEmail = $('<i>').text($('#em').val()).html();

            $('#modal .box').html(`
                <h3>Pemesanan Berhasil</h3>
                <p>Kode Booking: <b>${invoiceNo}</b><br>Waktu: ${new Date().toLocaleString('id-ID')}</p>
                <table>
                    <tr><td>Nama</td><td>${safeName}</td></tr>
                    <tr><td>Email</td><td>${safeEmail}</td></tr>
                    <tr><td>Tanggal kunjungan</td><td>${$('#dt').val()}</td></tr>
                    <tr><td>Kategori Tiket</td><td>${getSelectedCategory().val()} (${qty} orang)</td></tr>
                    <tr><td><b>Total Bayar</b></td><td><b>${formatRupiah(totalHarga)}</b></td></tr>
                </table>
                <p class="sim">Terima kasih! Tiket kunjungan Anda telah berhasil dikonfirmasi (simulasi).</p>
                <button class="btn" id="btn-close-modal">Selesai / Tutup</button>
            `);

            // Tombol untuk menutup modal setelah selesai
            $('#btn-close-modal').click(function () {
                $('#modal').hide();
            });

            // Reset form setelah konfirmasi
            $('#bf')[0].reset();
            calculateTotal();
        });
    });

    // ==========================================
    // 8. FILTER KATEGORI GALERI FOTO
    // ==========================================
    $('.filter-btn').click(function () {
        $('.filter-btn').removeClass('active');
        $(this).addClass('active');

        currentFilter = $(this).data('filter');
        currentGalIndex = 0;
        renderGalleryCarousel();
    });

    // ==========================================
    // 11. HERO AUTO-SLIDESHOW BACKGROUND (Ganti Otomatis Tiap 5 Detik)
    // ==========================================
    const $heroSlides = $('.hero-slide');
    const $heroIndicators = $('.indicator-item');
    const $heroCards = $('.hero-card');

    if ($heroSlides.length > 1) {
        let currentSlide = 0;
        let slideTimer = setInterval(nextSlide, 5000);

        function goToSlide(idx) {
            $heroSlides.removeClass('active').eq(idx).addClass('active');
            $heroIndicators.removeClass('active').eq(idx).addClass('active');
            $heroCards.removeClass('active').eq(idx).addClass('active');
            currentSlide = idx;
        }

        function nextSlide() {
            const next = (currentSlide + 1) % $heroSlides.length;
            goToSlide(next);
        }

        // Klik indikator (01-04) atau kartu preview di kanan hero untuk pindah slide
        $heroIndicators.add($heroCards).click(function () {
            const targetIdx = Number($(this).data('slide'));
            clearInterval(slideTimer);
            goToSlide(Number.isNaN(targetIdx) ? $(this).index() : targetIdx);
            slideTimer = setInterval(nextSlide, 5000);
        });
    }
});
