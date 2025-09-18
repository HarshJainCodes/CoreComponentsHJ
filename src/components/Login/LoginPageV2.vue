<template>
	<div class="w-100 h-100 d-flex justify-center align-center bg-teal-lighten-5">
		<v-card style="width: 450px; min-height: 420px" elevation="10" class="rounded-xl">
			<div class="d-flex flex-column justify-center align-center h-100">
				<v-icon class="ma-5" icon="mdi-airplane" color="teal-lighten-1" size="xxx-large"></v-icon>
				<span class="text-teal-lighten-1 font-weight-bold" style="font-size: x-large">
					Welcome To {{ websiteName }}
				</span>

				<span style="font-size: 14px; color: rgb(75 85 99)">
					Sign in to continue to your {{ miniTitle }}
				</span>

				<div v-if="!hasSentVerificationCode" class="my-10 d-flex justify-center flex-column">
					<div class="d-flex justify-center w-100">
						<v-tabs v-model="currentLoginTab" color="teal-lighten-1">
							<v-tab> Google Sign In </v-tab>
							<v-tab> Email Sign In </v-tab>
						</v-tabs>
					</div>
				</div>

				<div v-if="!hasSentVerificationCode" class="px-10 w-100">
					<v-window class="w-100" v-model="currentLoginTab">
						<v-window-item class="w-100">
							<div class="w-100 d-flex justify-center">
								<google-login
									class="w-100"
									:client-id="googleClientId"
									:callback="onGoogleAuthenticated"
									popup-type="TOKEN"
									ux-mode="redirect"
								>
									<template #default>
										<v-btn
											class="my-5 w-100 rounded-lg"
											prepend-icon="mdi-google"
											size="large"
											color="teal-lighten-1"
										>
											Continue With Google
										</v-btn>
									</template>
								</google-login>
							</div>
						</v-window-item>

						<v-window-item>
							<div class="w-100 d-flex flex-column align-center py-5 px-5">
								<v-text-field
									class="w-100"
									v-model="enteredEmail"
									color="teal-lighten-1"
									label="Email"
									type="email"
									variant="underlined"
								></v-text-field>

								<v-btn color="teal-lighten-1 w-100" @click="onClickSendVerificationCode">
									Send Verification Code
								</v-btn>
								<span class="py-1" style="font-size: 12px">
									We'll send you a 6-digit verification code
								</span>
							</div>
						</v-window-item>
					</v-window>
				</div>

				<div v-if="hasSentVerificationCode" class="w-100 px-10">
					<div class="w-100 d-flex flex-column">
						<div class="py-10">
							<v-btn
								variant="text"
								prepend-icon="mdi-arrow-left"
								color="teal-lighten-1"
								@click="onClickBackOnEmailOtp"
							>
								Back
							</v-btn>
						</div>

						<v-card class="w-100" variant="tonal" color="teal-lighten-1">
							<div class="d-flex flex-column justify-center align-center" style="font-size: 14px">
								<v-icon
									class="my-1"
									size="xxx-large"
									icon="mdi-checkbox-marked-circle-outline"
									color="teal-lighten-1"
								></v-icon>
								<span> Verification code sent to </span>
								<strong> {{ enteredEmail }} </strong>
							</div>
						</v-card>
						<span style="font-size: 12px"> Code expires in 10 minute </span>

						<v-otp-input v-model="enteredOtp" type="number" autofocus></v-otp-input>

						<v-btn
							class="w-100"
							color="teal-darken-3"
							variant="tonal"
							elevation="5"
							:disabled="isVerifyAndSignInBtnDisabled"
							@click="onClickVerifyOtp"
						>
							Verify and Sign In
						</v-btn>

						<v-btn
							class="my-2"
							color="teal-darken-3"
							variant="text"
							:disabled="resendOtpCountdown > 0"
                            @click="onClickResendOtp"
						>
							<div v-if="resendOtpCountdown > 0">Resend in {{ resendOtpCountdown }} s</div>
							<div v-else>Resend Code</div>
						</v-btn>
					</div>
				</div>
				<span class="py-5" style="font-size: 12px; color: rgb(75 85 99)">
					By signing in, you agree to our Terms of Service and Privacy Policy
				</span>
			</div>
		</v-card>
	</div>
</template>

<script lang="ts">
import { computed, defineComponent, ref, watch } from 'vue';
import { GoogleLogin } from 'vue3-google-login';

export default defineComponent({
	components: {
		GoogleLogin,
	},
	name: 'LoginPageV2',
	props: {
		websiteName: {
			type: String,
			required: true,
		},
		googleClientId: {
			type: String,
			required: true,
		},
		miniTitle: {
			type: String,
			required: true,
		},
	},
	emits: ['on-google-authenticated', 'on-send-verification-code', 'on-click-verify-otp', 'on-click-resend-otp'],
	setup(props, { emit }) {
		const currentLoginTab = ref(0);
		const enteredEmail = ref('');

		const enteredOtp = ref('');

		let intervalId;

		const hasSentVerificationCode = ref(false);

		const resendOtpCountdown = ref(60);

		const isVerifyAndSignInBtnDisabled = computed(() => enteredOtp.value.length !== 6);

		const onGoogleAuthenticated = (e) => {
			emit('on-google-authenticated', e);
		};

		const onClickSendVerificationCode = () => {
			emit('on-send-verification-code', enteredEmail.value);
			hasSentVerificationCode.value = true;
		};

		const onClickBackOnEmailOtp = () => {
			hasSentVerificationCode.value = false;
		};

		const startCount = () => {
			resendOtpCountdown.value = 60;
			intervalId = setInterval(() => {
				resendOtpCountdown.value -= 1;

				if (resendOtpCountdown.value === 0) {
					clearInterval(intervalId);
				}
			}, 1000);
		};

		const onClickVerifyOtp = () => {
			emit('on-click-verify-otp', {
				enteredEmail: enteredEmail.value,
				enteredOtp: enteredOtp.value,
			});
		};

        const onClickResendOtp = () => {
            startCount();
            console.log('Hi');
            emit('on-click-resend-otp', enteredEmail.value);
        }

		watch(hasSentVerificationCode, (value) => {
			if (value) {
				clearInterval(intervalId);
				startCount();
			}
		});

		return {
			enteredOtp,
			currentLoginTab,
			enteredEmail,
			hasSentVerificationCode,
			isVerifyAndSignInBtnDisabled,
			resendOtpCountdown,
			onGoogleAuthenticated,
			onClickSendVerificationCode,
			onClickBackOnEmailOtp,
			onClickVerifyOtp,
            onClickResendOtp,
		};
	},
});
</script>
