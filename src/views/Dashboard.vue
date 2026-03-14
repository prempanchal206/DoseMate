<template>
  <div class="dashboard-container">
    <div class="dashboard-header">
      <font-awesome-icon
        :icon="['fas', 'arrow-left-long']"
        class="back-icon"
        @click="$router.back()"
      />

      <h1>Welcome, {{ capitalText(name) }}</h1>
    </div>

    <div class="search-wrapper">
      <input
        type="text"
        v-model="searchQuery"
        placeholder="Search medicine..."
      />
    </div>

    <button class="add-btn" @click="showAddModal = true">Add Medicine</button>
    <AddMedicine
      v-if="showAddModal"
      :editMedicineData="newMedicine"
      :editingIndex="editingIndex"
      @save="handleSaveMedicine"
      @close="closeModal"
    />
    <transition-group name="fade-slide" tag="div" class="medicine-list">
      <div
        v-for="(medicine, index) in displayedMedicines"
        :key="medicine.tabName + index"
        class="medicine-item"
      >
        <div class="medicine-header">
          <h3>{{ capitalText(medicine.tabName) }}</h3>

          <div class="medicine-actions">
            <font-awesome-icon
              icon="pen-to-square"
              @click="editMedicine(index)"
            />
            <font-awesome-icon
              :icon="['far', 'trash-can']"
              @click="deleteMedicine(index)"
            />
          </div>
        </div>

        <p>Use: {{ capitalText(medicine.use) }}</p>
        <p>When to take: {{ capitalText(medicine.whenToTake) }}</p>
        <p>How to take: {{ capitalText(medicine.howToTake) }}</p>
      </div>
    </transition-group>
    <p v-if="displayedMedicines.length === 0">No medicines found.</p>
  </div>
</template>

<script>
import AddMedicine from "@/components/AddMedicine.vue";

export default {
  props: {
    name: {
      type: String,
      required: true,
    },
  },
  components: {
    AddMedicine,
  },
  data() {
    return {
      searchQuery: "",
      debouncedQuery: "",
      allMedicines: [],
      showAddModal: false,
      editingIndex: null,
      newMedicine: null,
    };
  },
  mounted() {
    const storedProfiles = JSON.parse(localStorage.getItem("profiles")) || [];
    const profile = storedProfiles.find(
      (p) => p.name.toLowerCase() === this.name.toLowerCase()
    );

    if (!profile) {
      alert(`Profile "${this.name}" does not exist.`);
      this.$router.replace({ name: "home" });
      return;
    }

    this.allMedicines = Array.isArray(profile.medicines)
      ? profile.medicines
      : [];

    this.allMedicines.forEach((m) => {
      m._tabName = m.tabName?.toLowerCase() || "";
      m._use = m.use?.toLowerCase() || "";
      m._whenToTake = m.whenToTake?.toLowerCase() || "";
      m._howToTake = m.howToTake?.toLowerCase() || "";
    });
  },
  watch: {
    searchQuery: {
      handler(val) {
        clearTimeout(this._searchTimeout);
        this._searchTimeout = setTimeout(() => {
          this.debouncedQuery = val.toLowerCase();
        }, 300);
      },
      immediate: true,
    },
  },
  computed: {
    displayedMedicines() {
      if (this.debouncedQuery.length < 3) {
        return this.allMedicines.slice(0, 3);
      }
      return this.allMedicines.filter(
        (m) =>
          m._tabName.includes(this.debouncedQuery) ||
          m._use.includes(this.debouncedQuery) ||
          m._whenToTake.includes(this.debouncedQuery) ||
          m._howToTake.includes(this.debouncedQuery)
      );
    },
    isSaveButtonDisabled() {
      return (
        !this.newMedicine.tabName ||
        !this.newMedicine.use ||
        !this.newMedicine.whenToTake ||
        !this.newMedicine.howToTake
      );
    },
  },
  methods: {
    capitalText(text) {
      if (!text || typeof text !== "string") {
        return null;
      }
      return text.charAt(0).toUpperCase() + text.slice(1);
    },
    closeModal() {
      this.showAddModal = false;
      this.newMedicine = null;
      this.editingIndex = null;
    },

    handleSaveMedicine({ medicine, index }) {
      if (index !== null && index !== undefined) {
        this.allMedicines[index] = medicine;
      } else {
        this.allMedicines.push(medicine);
      }

      const storedProfiles = JSON.parse(localStorage.getItem("profiles")) || [];

      const profileIndex = storedProfiles.findIndex(
        (p) => p.name.toLowerCase() === this.name.toLowerCase()
      );

      if (profileIndex !== -1) {
        storedProfiles[profileIndex].medicines = this.allMedicines;
        localStorage.setItem("profiles", JSON.stringify(storedProfiles));
      }

      this.closeModal();
    },
    editMedicine(index) {
      const medicine = this.allMedicines[index];
      this.newMedicine = { ...medicine };
      this.editingIndex = index;
      this.showAddModal = true;
    },

    deleteMedicine(index) {
      const medicineName = this.allMedicines[index].tabName;
      const confirmDelete = window.confirm(
        `Are you sure you want to delete "${medicineName}" medicine?`
      );

      if (!confirmDelete) return;
      this.allMedicines.splice(index, 1);
      const storedProfiles = JSON.parse(localStorage.getItem("profiles")) || [];
      const profileIndex = storedProfiles.findIndex(
        (p) => p.name.toLowerCase() === this.name.toLowerCase()
      );

      if (profileIndex !== -1) {
        storedProfiles[profileIndex].medicines = this.allMedicines;
        localStorage.setItem("profiles", JSON.stringify(storedProfiles));
      }
    },
  },
};
</script>