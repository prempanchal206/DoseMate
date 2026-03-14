<template>
  <div id="app">
    <div class="login-container">
      <h1>Medication Profiles</h1>
      <div class="profile-container">
        <div v-for="(profile, index) in profiles" :key="index" class="profile">
          <div
            class="avatar"
            :style="{ backgroundColor: profile.color }"
            @click="onUserClick(index)"
          >
            <span class="avatar-text">
              {{ profile.emoji ? profile.emoji : "🙂" }}
            </span>
          </div>
          <p class="truncate" :title="getTooltip(profile.name, 7)">
            {{ profile.name }}
          </p>
          <div
            v-if="isManageProfileClick"
            class="edit-icon"
            @click="editProfile(index)"
          >
            ✏️
          </div>
        </div>
        <div class="add-profile" v-if="!isManageProfileClick">
          <button @click="toggleForm">+</button>
        </div>
      </div>

      <div v-if="isNewProfile" class="form-container">
        <form @submit.prevent="submitProfile">
          <input
            type="text"
            v-model="newProfileName"
            placeholder="Enter Name"
            :class="{ 'input-error': showNameError }"
          />
          <p v-if="showNameError" class="error-text">
            Profile name is required
          </p>
          <div class="form-actions">
            <div class="emoji-picker-wrapper" ref="pickerWrapper">
              <button type="button" @click="toggleEmojiPicker">
                {{ selectedEmoji || "Select Emoji" }}
              </button>
              <div v-if="showEmojiPicker" class="emoji-picker-popup">
                <emoji-picker @emoji-click="onEmojiSelect"></emoji-picker>
              </div>
            </div>

            <button type="submit">
              {{ editingIndex !== null ? "Update" : "Add" }} Profile
            </button>

            <button
              type="button"
              @click="
                profiles.length > 0 &&
                  editingIndex !== null &&
                  onDelete(editingIndex)
              "
              :disabled="isDeleteDisabled"
              :class="{
                disabled: profiles.length === 0 || editingIndex === null,
              }"
            >
              Delete Profile
            </button>

            <button type="button" @click="cancelEdit">Cancel</button>
          </div>
        </form>
      </div>

      <button
        class="manage-profiles"
        :class="{ disabled: profiles.length === 0 }"
        :disabled="profiles.length === 0"
        @click="handleManageProfilesClick"
      >
        {{ isManageProfileClick ? "Done" : "Manage Profiles" }}
      </button>

      <Dashboard v-if="isShowProfile" :name="selectedProfileName" />
    </div>
  </div>
</template>

<script>
import Dashboard from "@/views/Dashboard.vue";

export default {
  name: "HelloWorld",
  components: {
    Dashboard,
  },
  data() {
    return {
      profiles: [],
      isNewProfile: false,
      isManageProfileClick: false,
      newProfileName: "",
      selectedEmoji: "",
      editingIndex: null,
      showEmojiPicker: false,
      isShowProfile: false,
      selectedProfileName: "",
      submitted: false,
    };
  },
  created() {
    this.profiles = JSON.parse(localStorage.getItem("profiles")) || [];
  },
  computed: {
    isDeleteDisabled() {
      return this.editingIndex === null || !this.newProfileName.trim();
    },
    showNameError() {
      return this.submitted && !this.newProfileName.trim();
    },
  },
  mounted() {
    document.addEventListener("click", this.handleClickOutside);
  },
  beforeUnmount() {
    document.removeEventListener("click", this.handleClickOutside);
  },
  methods: {
    toggleForm() {
      this.isNewProfile = !this.isNewProfile;
      this.newProfileName = "";
      this.selectedEmoji = "";
      this.editingIndex = null;
      this.showEmojiPicker = false;
      this.submitted = false;
    },
    handleManageProfilesClick() {
      if (this.profiles.length === 0) {
        return null;
      }
      this.toggleManageProfiles();
    },
    toggleManageProfiles() {
      this.isManageProfileClick = !this.isManageProfileClick;
      this.isNewProfile = false;
      this.editingIndex = null;
      this.showEmojiPicker = false;
    },
    toggleEmojiPicker() {
      this.showEmojiPicker = !this.showEmojiPicker;
    },
    handleClickOutside(event) {
      const picker = this.$refs.pickerWrapper;
      if (picker && !picker.contains(event.target)) {
        this.showEmojiPicker = false;
      }
    },
    submitProfile() {
      this.submitted = true;

      if (!this.newProfileName.trim()) {
        return;
      }

      const profileData = {
        name: this.newProfileName,
        emoji: this.selectedEmoji,
        color:
          this.editingIndex !== null
            ? this.profiles[this.editingIndex].color
            : this.getRandomColor(),
        medicines:
          this.editingIndex !== null
            ? this.profiles[this.editingIndex].medicines || []
            : [],
      };

      if (this.editingIndex !== null) {
        this.profiles.splice(this.editingIndex, 1, profileData);
      } else {
        this.profiles.push(profileData);
      }

      localStorage.setItem("profiles", JSON.stringify(this.profiles));

      this.submitted = false;
      this.toggleForm();
    },
    editProfile(index) {
      const profile = this.profiles[index];
      this.newProfileName = profile.name;
      this.selectedEmoji = profile.emoji;
      this.isNewProfile = true;
      this.editingIndex = index;
      this.showEmojiPicker = false;
    },
    cancelEdit() {
      this.toggleForm();
    },
    onEmojiSelect(event) {
      this.selectedEmoji = event.detail.unicode;
      this.showEmojiPicker = false;
    },
    getRandomColor() {
      const letters = "0123456789ABCDEF";
      let color = "#";
      for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
      }
      return color;
    },
    onDelete(index) {
      const profileName = this.profiles[index].name;

      const confirmed = window.confirm(
        `Are you sure you want to delete "${profileName}"?`
      );

      if (confirmed) {
        this.profiles.splice(index, 1);
        localStorage.setItem("profiles", JSON.stringify(this.profiles));

        if (this.editingIndex === index) {
          this.cancelEdit();
        }

        if (this.profiles.length === 0) {
          this.isManageProfileClick = false;
          this.isNewProfile = false;
        }
      }
    },
    onUserClick(index) {
      const selectedName = this.profiles[index].name;
      this.$router.push({ name: "dashboard", params: { name: selectedName } });
      this.selectedProfileName = selectedName;
      this.isShowProfile = true;
    },
    getTooltip(text, maxLength = 7) {
      return text.length > maxLength ? text : "";
    },
  },
};
</script>