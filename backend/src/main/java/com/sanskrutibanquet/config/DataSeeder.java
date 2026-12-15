package com.sanskrutibanquet.config;

import com.sanskrutibanquet.entity.AdminUser;
import com.sanskrutibanquet.entity.BanquetPackage;
import com.sanskrutibanquet.entity.GalleryItem;
import com.sanskrutibanquet.entity.MenuCategory;
import com.sanskrutibanquet.entity.MenuItem;
import com.sanskrutibanquet.entity.enums.AdminRole;
import com.sanskrutibanquet.repository.AdminUserRepository;
import com.sanskrutibanquet.repository.BanquetPackageRepository;
import com.sanskrutibanquet.repository.GalleryItemRepository;
import com.sanskrutibanquet.repository.MenuCategoryRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Seeds initial venue catalog (menu, packages, gallery) and optional bootstrap admin user
 * on first startup when tables are empty.
 */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataSeeder implements CommandLineRunner {

    private final AdminUserRepository adminRepository;
    private final MenuCategoryRepository menuCategoryRepository;
    private final BanquetPackageRepository packageRepository;
    private final GalleryItemRepository galleryRepository;
    private final PasswordEncoder passwordEncoder;

    private final String adminUsername;
    private final String adminEmail;
    private final String adminPassword;

    public DataSeeder(
            AdminUserRepository adminRepository,
            MenuCategoryRepository menuCategoryRepository,
            BanquetPackageRepository packageRepository,
            GalleryItemRepository galleryRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.seed.admin.username:admin}") String adminUsername,
            @Value("${app.seed.admin.email:admin@sanskrutibanquet.com}") String adminEmail,
            @Value("${app.seed.admin.password:}") String adminPassword
    ) {
        this.adminRepository = adminRepository;
        this.menuCategoryRepository = menuCategoryRepository;
        this.packageRepository = packageRepository;
        this.galleryRepository = galleryRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminUsername = adminUsername;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedAdminIfConfigured();
        seedGalleryIfEmpty();
        seedPackagesIfEmpty();
        seedMenuIfEmpty();
    }

    private void seedAdminIfConfigured() {
        if (adminRepository.count() == 0 && adminPassword != null && !adminPassword.isBlank()) {
            AdminUser admin = new AdminUser();
            admin.setUsername(adminUsername.trim());
            admin.setEmail(adminEmail.trim().toLowerCase());
            admin.setFullName("Sanskruti Banquet Admin");
            admin.setPasswordHash(passwordEncoder.encode(adminPassword));
            admin.setRole(AdminRole.ROLE_ADMIN);
            admin.setEnabled(true);
            adminRepository.save(admin);
        }
    }

    private void seedGalleryIfEmpty() {
        if (galleryRepository.count() > 0) return;

        galleryRepository.saveAll(List.of(
                createGallery("interior", "Interior", "Main Banquet Hall Interior",
                        "Wide-angle view of the indoor air-conditioned banquet hall, ceiling lighting, and marble-finish flooring.",
                        "images/interior.jpg", 1),
                createGallery("stage", "Stage", "Ceremonial Wedding Stage",
                        "Elevated mandap and reception stage backdrop decorated for weddings and engagement ceremonies.",
                        "images/stage.jpg", 2),
                createGallery("seating", "Seating", "Guest Seating Arrangements",
                        "Flexible theatre-style and round-table banquet seating configurations for 80 to 200+ guests.",
                        "images/seating.jpg", 3),
                createGallery("decor", "Decoration", "Wedding & Floral Decoration",
                        "Custom floral drapes, entrance foyer styling, and warm ambient lighting tailored to event themes.",
                        "images/decor.jpg", 4),
                createGallery("dining", "Dining", "Dining & Buffet Arrangements",
                        "Dedicated dining area with organized buffet counters and comfortable hospitality service.",
                        "images/dining.jpg", 5)
        ));
    }

    private GalleryItem createGallery(String slug, String category, String title, String desc, String path, int order) {
        GalleryItem item = new GalleryItem();
        item.setSlug(slug);
        item.setCategory(category);
        item.setTitle(title);
        item.setDescription(desc);
        item.setImagePath(path);
        item.setDisplayOrder(order);
        item.setActive(true);
        return item;
    }

    private void seedPackagesIfEmpty() {
        if (packageRepository.count() > 0) return;

        BanquetPackage p1 = new BanquetPackage();
        p1.setName("Intimate Celebration");
        p1.setPricePerPlateLabel("Price on Request (Indicative)");
        p1.setGuestsRange("80 – 120 Guests");
        p1.setFeatured(false);
        p1.setDisplayOrder(1);
        p1.setInclusions(List.of(
                "Welcome drinks & 2 starter selections",
                "Main course, Indian breads, rice & 1 dessert",
                "Air-conditioned banquet hall access",
                "Standard seating & dining arrangement",
                "Basic stage & ambient lighting"
        ));

        BanquetPackage p2 = new BanquetPackage();
        p2.setName("Royal Wedding & Reception");
        p2.setPricePerPlateLabel("Price on Request (Indicative)");
        p2.setGuestsRange("150 – 250 Guests");
        p2.setFeatured(true);
        p2.setDisplayOrder(2);
        p2.setInclusions(List.of(
                "Welcome drinks & 3 starter selections",
                "Elaborate vegetarian main course, breads, biryani & 2 desserts",
                "Customized mandap / reception stage decoration",
                "Private changing rooms for family",
                "Dedicated lighting, sound & event coordination"
        ));

        BanquetPackage p3 = new BanquetPackage();
        p3.setName("Corporate & Social Gatherings");
        p3.setPricePerPlateLabel("Price on Request (Indicative)");
        p3.setGuestsRange("80 – 180 Guests");
        p3.setFeatured(false);
        p3.setDisplayOrder(3);
        p3.setInclusions(List.of(
                "Welcome refreshments & curated buffet lunch/dinner",
                "Theatre or cluster seating configuration",
                "Audio/microphone setup for presentations",
                "Full dining service & hospitality staff"
        ));

        packageRepository.saveAll(List.of(p1, p2, p3));
    }

    private void seedMenuIfEmpty() {
        if (menuCategoryRepository.count() > 0) return;

        MenuCategory drinks = createCategory("Welcome Drinks", 1);
        addMenuItem(drinks, "Kesar Badam Thandai", "Chilled saffron and almond traditional welcome drink.", "Signature");
        addMenuItem(drinks, "Fresh Mint & Lime Cooler", "Refreshing citrus cooler served with crushed ice.", "Refreshing");

        MenuCategory starters = createCategory("Starters", 2);
        addMenuItem(starters, "Paneer Tikka Angara", "Char-grilled cottage cheese marinated in spiced yogurt.", "Popular");
        addMenuItem(starters, "Hara Bhara Kebab", "Crisp spinach, green pea, and herb medallions.", "Classic");

        MenuCategory mains = createCategory("Main Course", 3);
        addMenuItem(mains, "Paneer Butter Masala", "Rich tomato-cashew gravy finished with cream and fenugreek.", "Chef Special");
        addMenuItem(mains, "Subz Diwani Handi", "Seasonal vegetables simmered in aromatic spiced gravy.", "Vegetarian");

        MenuCategory breads = createCategory("Indian Breads", 4);
        addMenuItem(breads, "Butter Naan", "Soft tandoor-baked flatbread brushed with butter.", "Classic");
        addMenuItem(breads, "Laccha Paratha", "Flaky layered whole-wheat bread.", "Classic");

        MenuCategory rice = createCategory("Rice & Biryani", 5);
        addMenuItem(rice, "Subz Dum Biryani", "Fragrant basmati rice layered with spiced vegetables and saffron.", "Signature");

        MenuCategory desserts = createCategory("Desserts", 6);
        addMenuItem(desserts, "Warm Gulab Jamun", "Classic khoya dumplings in cardamom-rose syrup.", "Classic");
        addMenuItem(desserts, "Moong Dal Halwa", "Slow-roasted lentil dessert with ghee and dry fruits.", "Festive");

        menuCategoryRepository.saveAll(List.of(drinks, starters, mains, breads, rice, desserts));
    }

    private MenuCategory createCategory(String name, int order) {
        MenuCategory cat = new MenuCategory();
        cat.setName(name);
        cat.setDisplayOrder(order);
        cat.setActive(true);
        return cat;
    }

    private void addMenuItem(MenuCategory cat, String name, String desc, String tag) {
        MenuItem item = new MenuItem();
        item.setCategory(cat);
        item.setName(name);
        item.setDescription(desc);
        item.setTag(tag);
        item.setVegetarian(true);
        item.setAvailable(true);
        cat.getItems().add(item);
    }
}
