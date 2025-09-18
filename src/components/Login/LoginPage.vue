<template>
	<div class="d-flex w-100 h-100 pa-5">
		<div class="bg-teal-lighten-4 h-100" v-if="!mobile" style="width: 40%">
			<div class="text-h4 text-white pa-10">
				<slot name="topHeading" />
			</div>
		</div>

		<div class="position-absolute" v-if="!mobile" style="top: 20%; left: 10%">
			<v-img width="900" :src="imageSrc"> </v-img>
		</div>

		<div
			class="h-100 pa-5 d-flex flex-column align-center justify-center"
			:class="{
				full_width: mobile,
				partial_width: !mobile,
			}"
		>
			<div class="text-h4 pt-10 font-weight-bold text-center">
				<div v-if="currentView === LoginModes.CreateAccount">
					{{ loginStrings.CreateAccount }}
				</div>
				<div v-if="currentView === LoginModes.LoginToAccount">
					{{ loginStrings.WelcomeBack }}
				</div>
			</div>
			<google-login
				class="pa-10"
				popup-type="TOKEN"
				ux-mode="redirect"
				:client-id="googleClientId"
				:callback="onGoogleAuthenticated"
			>
				<v-btn prepend-icon="mdi-google" color="teal-lighten-4" size="large">
					Continue With Google
				</v-btn>
			</google-login>

			<div class="text-h5 text-blue-grey-lighten-3 text-center">- OR -</div>

			<div
				class="d-flex flex-column pt-5"
				:class="{
					'w-50': !mobile,
					'w-100 px-5': mobile,
				}"
			>
				<v-text-field
					v-model="userName"
					label="UserName"
					type="text"
					variant="underlined"
					data-qa-id="username-field"
				></v-text-field>
				<v-text-field
					v-model="email"
					label="Email"
					type="email"
					variant="underlined"
					data-qa-id="email-field"
				></v-text-field>
				<v-text-field
					v-model="password"
					label="Password"
					:type="showPassword ? 'text' : 'password'"
					:append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
					@click:append-inner="onClickPasswordEye"
					variant="underlined"
					data-qa-id="password-field"
				></v-text-field>
			</div>

			<v-btn
				color="teal-lighten-4 border-radius-10"
				border="md"
				rounded
				size="x-large"
				@click="onClickLoginOrRegister"
				data-qa-id="login-action-btn"
			>
				<div class="text-black h-100">
					<div v-if="currentView === LoginModes.CreateAccount">
						{{ loginStrings.CreateAccount }}
					</div>
					<div v-if="currentView === LoginModes.LoginToAccount">
						{{ loginStrings.Login }}
					</div>
				</div>
			</v-btn>

			<div
				class="text-h6 pa-5"
				:class="{
					'text-h5': !mobile,
					'text-h6': mobile,
				}"
			>
				<div v-if="currentView === LoginModes.CreateAccount">
					{{ loginStrings.AlreadyHaveAnAccount }}
					<span
						class="text-teal-lighten-2 login-custom-class"
						@click="onClickAlreadyHaveAnAccountOrSignup"
						data-qa-id="login-hyperlink"
					>
						{{ loginStrings.Login }}
					</span>
				</div>
				<div v-if="currentView === LoginModes.LoginToAccount">
					{{ loginStrings.DontHaveAnAccount }}
					<span
						class="text-teal-lighten-2 login-custom-class"
						data-qa-id="signup-hyperlink"
						@click="onClickAlreadyHaveAnAccountOrSignup"
						>{{ loginStrings.SignUp }}</span
					>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue';
import { VBtn } from 'vuetify/components';
import random_shapes from '@/assets/images/random_shapes.png';
import { AppString } from '../../AppStringStore';
import { LoginModes } from './Constants';
import { GoogleLogin } from 'vue3-google-login';
import { useDisplay } from 'vuetify/lib/framework.mjs';

export default defineComponent({
	name: 'LoginPage',
	components: {
		VBtn,
		GoogleLogin,
	},
	emits: ['on-google-authenticated', 'on-click-login-or-register'],
	props: {
		imageSrc: {
			type: String,
			required: false,
			default: random_shapes,
		},
		googleClientId: {
			type: String,
			required: true,
		},
	},
	setup(props, { emit }) {
		const { mobile } = useDisplay();
		const loginStrings = AppString.LoginStrings;

		const currentView = ref(LoginModes.CreateAccount);
		const userName = ref('');
		const email = ref('');
		const password = ref('');
		const showPassword = ref(false);

		const onGoogleAuthenticated = (e) => {
			emit('on-google-authenticated', e);
		};

		const onClickLoginOrRegister = () => {
			emit('on-click-login-or-register', {
				currentView: currentView.value,
				userName: userName.value,
				email: email.value,
				password: password.value,
			});
		};

		const onClickAlreadyHaveAnAccountOrSignup = () => {
			if (currentView.value === LoginModes.CreateAccount) {
				currentView.value = LoginModes.LoginToAccount;
			} else if (currentView.value === LoginModes.LoginToAccount) {
				currentView.value = LoginModes.CreateAccount;
			}
		};

		const onClickPasswordEye = () => {
			showPassword.value = !showPassword.value;
		};

		return {
			loginStrings,
			currentView,
			LoginModes,
			userName,
			email,
			password,
			showPassword,
			mobile,
			onGoogleAuthenticated,
			onClickLoginOrRegister,
			onClickPasswordEye,
			onClickAlreadyHaveAnAccountOrSignup,
		};
	},
});
</script>

<style scoped>
.login-custom-class:hover {
	cursor: pointer !important;
}

.full_width {
	width: 100%;
}

.partial_width {
	width: 60%;
}
</style>
