<template>
  <div class="modal-overlay">
    <div class="modal">
      <h2>
        {{ editingIndex !== null ? "Edit Medication" : "Add Medication" }}
      </h2>

      <input v-model="medicine.tabName" placeholder="Medicine Name" />
      <input v-model="medicine.use" placeholder="Use (example: Fever)" />
      <input
        v-model="medicine.whenToTake"
        placeholder="When to take (example: After food)"
      />
      <input
        v-model="medicine.howToTake"
        placeholder="How to take (example: 1 tablet)"
      />

      <div class="modal-actions">
        <button @click="handleSave" :disabled="isSaveButtonDisabled">
          Save
        </button>

        <button @click="$emit('close')">Cancel</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "AddMedicine",

  props: {
    editMedicineData: Object,
    editingIndex: Number,
  },

  data() {
    return {
      medicine: {
        tabName: "",
        use: "",
        whenToTake: "",
        howToTake: "",
      },
    };
  },

  mounted() {
    if (this.editMedicineData) {
      this.medicine = { ...this.editMedicineData };
    }
  },

  computed: {
    isSaveButtonDisabled() {
      return (
        !this.medicine.tabName ||
        !this.medicine.use ||
        !this.medicine.whenToTake ||
        !this.medicine.howToTake
      );
    },
  },

  methods: {
    handleSave() {
      this.$emit("save", {
        medicine: this.medicine,
        index: this.editingIndex,
      });
    },
  },
};
</script>
