"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import { useCarStore } from "@/store/carStore";
import { formatMileage, getLocation } from "@/utils/formatters";
import styles from "./page.module.css";

export default function CarDetailsPage() {
  const params = useParams<{ id: string }>();
  const selectedCar = useCarStore((state) => state.selectedCar);
  const loadingCar = useCarStore((state) => state.loadingCar);
  const carError = useCarStore((state) => state.carError);
  const fetchSingleCar = useCarStore((state) => state.fetchSingleCar);
  const clearSelectedCar = useCarStore((state) => state.clearSelectedCar);

  const [formState, setFormState] = useState({
    name: "",
    email: "",
    bookingDate: "",
    comment: "",
  });

  useEffect(() => {
    void fetchSingleCar(params.id);

    return () => {
      clearSelectedCar();
    };
  }, [params.id, fetchSingleCar, clearSelectedCar]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    toast.success("Your rental request was sent successfully!");

    setFormState({
      name: "",
      email: "",
      bookingDate: "",
      comment: "",
    });
  };

  if (loadingCar) {
    return (
      <section className={styles.wrapper}>
        <div className="container">
          <p>Loading car details...</p>
        </div>
      </section>
    );
  }

  if (carError || !selectedCar) {
    return (
      <section className={styles.wrapper}>
        <div className="container">
          <p className={styles.error}>{carError || "Car not found"}</p>
        </div>
      </section>
    );
  }

  const price = selectedCar.rentalPrice.startsWith("$")
    ? selectedCar.rentalPrice
    : `$${selectedCar.rentalPrice}`;
  const numericId = selectedCar.id.replace(/\D/g, "");
  const shortId = (numericId || selectedCar.id).slice(0, 4);
  const locationText = getLocation(selectedCar.address);

  return (
    <section className={styles.wrapper}>
      <div className={`container ${styles.layout}`}>
        <div className={styles.leftColumn}>
          <div className={styles.imageWrap}>
            <Image
              src={selectedCar.img}
              alt={`${selectedCar.brand} ${selectedCar.model}`}
              fill
              unoptimized
              className={styles.image}
            />
          </div>

          <aside className={styles.formWrap}>
            <h2>Book your car now</h2>
            <p>Stay connected! We are always ready to help you.</p>

            <form className={styles.form} onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Name*"
                required
                value={formState.name}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    name: event.target.value,
                  }))
                }
              />
              <input
                type="email"
                placeholder="Email*"
                required
                value={formState.email}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    email: event.target.value,
                  }))
                }
              />
              <input
                type={formState.bookingDate ? "date" : "text"}
                placeholder="Booking date"
                required
                value={formState.bookingDate}
                onFocus={(event) => {
                  event.currentTarget.type = "date";
                }}
                onBlur={(event) => {
                  if (!event.currentTarget.value) {
                    event.currentTarget.type = "text";
                  }
                }}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    bookingDate: event.target.value,
                  }))
                }
              />
              <textarea
                placeholder="Comment"
                value={formState.comment}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    comment: event.target.value,
                  }))
                }
              />

              <button type="submit">Send</button>
            </form>
          </aside>
        </div>

        <article className={styles.rightColumn}>
          <div className={styles.headingRow}>
            <h1 className={styles.title}>
              {selectedCar.brand} {selectedCar.model}, {selectedCar.year}
            </h1>
            <span className={styles.idShort}>Id: {shortId}</span>
          </div>

          <p className={styles.locationLine}>
            <span className={styles.locationIcon} aria-hidden="true">
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M11.5306 8.38125C11.0394 9.37687 10.3738 10.3688 9.69313 11.2594C9.04677 12.0984 8.35642 12.9027 7.625 13.6687C6.89358 12.9027 6.20324 12.0984 5.55688 11.2594C4.87625 10.3688 4.21063 9.37687 3.71938 8.38125C3.2225 7.37531 2.9375 6.43313 2.9375 5.625C2.9375 4.3818 3.43136 3.18951 4.31044 2.31044C5.18951 1.43136 6.3818 0.9375 7.625 0.9375C8.8682 0.9375 10.0605 1.43136 10.9396 2.31044C11.8186 3.18951 12.3125 4.3818 12.3125 5.625C12.3125 6.43313 12.0266 7.37531 11.5306 8.38125ZM7.625 15C7.625 15 13.25 9.66938 13.25 5.625C13.25 4.13316 12.6574 2.70242 11.6025 1.64752C10.5476 0.592632 9.11684 0 7.625 0C6.13316 0 4.70242 0.592632 3.64752 1.64752C2.59263 2.70242 2 4.13316 2 5.625C2 9.66938 7.625 15 7.625 15Z"
                  fill="#101828"
                />
                <path
                  d="M7.625 7.5C7.12772 7.5 6.65081 7.30246 6.29917 6.95083C5.94754 6.59919 5.75 6.12228 5.75 5.625C5.75 5.12772 5.94754 4.65081 6.29917 4.29917C6.65081 3.94754 7.12772 3.75 7.625 3.75C8.12228 3.75 8.59919 3.94754 8.95082 4.29917C9.30246 4.65081 9.5 5.12772 9.5 5.625C9.5 6.12228 9.30246 6.59919 8.95082 6.95083C8.59919 7.30246 8.12228 7.5 7.625 7.5ZM7.625 8.4375C8.37092 8.4375 9.08629 8.14118 9.61374 7.61374C10.1412 7.08629 10.4375 6.37092 10.4375 5.625C10.4375 4.87908 10.1412 4.16371 9.61374 3.63626C9.08629 3.10882 8.37092 2.8125 7.625 2.8125C6.87908 2.8125 6.16371 3.10882 5.63626 3.63626C5.10882 4.16371 4.8125 4.87908 4.8125 5.625C4.8125 6.37092 5.10882 7.08629 5.63626 7.61374C6.16371 8.14118 6.87908 8.4375 7.625 8.4375Z"
                  fill="#101828"
                />
              </svg>
            </span>
            <span className={styles.locationDetails}>
              <span>{locationText}</span>
              <span>Mileage: {formatMileage(selectedCar.mileage)} km</span>
            </span>
          </p>

          <p className={styles.priceLine}>{price}</p>

          <p className={styles.description}>{selectedCar.description}</p>

          <h2 className={styles.sectionTitle}>Rental Conditions:</h2>
          <ul className={`${styles.list} ${styles.iconList}`}>
            {selectedCar.rentalConditions.map((condition) => (
              <li key={condition}>{condition}</li>
            ))}
          </ul>

          <h2 className={styles.sectionTitle}>Car Specifications:</h2>
          <ul className={`${styles.list} ${styles.specList}`}>
            <li className={styles.specItem}>
              <span className={styles.specIcon} aria-hidden="true">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M3.5 0C3.63261 0 3.75979 0.0526784 3.85355 0.146447C3.94732 0.240215 4 0.367392 4 0.5V1H12V0.5C12 0.367392 12.0527 0.240215 12.1464 0.146447C12.2402 0.0526784 12.3674 0 12.5 0C12.6326 0 12.7598 0.0526784 12.8536 0.146447C12.9473 0.240215 13 0.367392 13 0.5V1H14C14.5304 1 15.0391 1.21071 15.4142 1.58579C15.7893 1.96086 16 2.46957 16 3V14C16 14.5304 15.7893 15.0391 15.4142 15.4142C15.0391 15.7893 14.5304 16 14 16H2C1.46957 16 0.960859 15.7893 0.585786 15.4142C0.210714 15.0391 0 14.5304 0 14V3C0 2.46957 0.210714 1.96086 0.585786 1.58579C0.960859 1.21071 1.46957 1 2 1H3V0.5C3 0.367392 3.05268 0.240215 3.14645 0.146447C3.24021 0.0526784 3.36739 0 3.5 0ZM2 2C1.73478 2 1.48043 2.10536 1.29289 2.29289C1.10536 2.48043 1 2.73478 1 3V14C1 14.2652 1.10536 14.5196 1.29289 14.7071C1.48043 14.8946 1.73478 15 2 15H14C14.2652 15 14.5196 14.8946 14.7071 14.7071C14.8946 14.5196 15 14.2652 15 14V3C15 2.73478 14.8946 2.48043 14.7071 2.29289C14.5196 2.10536 14.2652 2 14 2H2Z"
                    fill="#667085"
                  />
                  <path
                    d="M2.5 4C2.5 3.86739 2.55268 3.74021 2.64645 3.64645C2.74021 3.55268 2.86739 3.5 3 3.5H13C13.1326 3.5 13.2598 3.55268 13.3536 3.64645C13.4473 3.74021 13.5 3.86739 13.5 4V5C13.5 5.13261 13.4473 5.25979 13.3536 5.35355C13.2598 5.44732 13.1326 5.5 13 5.5H3C2.86739 5.5 2.74021 5.44732 2.64645 5.35355C2.55268 5.25979 2.5 5.13261 2.5 5V4Z"
                    fill="#667085"
                  />
                </svg>
              </span>
              <span>Year: {selectedCar.year}</span>
            </li>
            <li className={styles.specItem}>
              <span className={styles.specIcon} aria-hidden="true">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M4 9C4 9.26522 3.89464 9.51957 3.70711 9.70711C3.51957 9.89464 3.26522 10 3 10C2.73478 10 2.48043 9.89464 2.29289 9.70711C2.10536 9.51957 2 9.26522 2 9C2 8.73478 2.10536 8.48043 2.29289 8.29289C2.48043 8.10536 2.73478 8 3 8C3.26522 8 3.51957 8.10536 3.70711 8.29289C3.89464 8.48043 4 8.73478 4 9ZM14 9C14 9.26522 13.8946 9.51957 13.7071 9.70711C13.5196 9.89464 13.2652 10 13 10C12.7348 10 12.4804 9.89464 12.2929 9.70711C12.1054 9.51957 12 9.26522 12 9C12 8.73478 12.1054 8.48043 12.2929 8.29289C12.4804 8.10536 12.7348 8 13 8C13.2652 8 13.5196 8.10536 13.7071 8.29289C13.8946 8.48043 14 8.73478 14 9ZM6 8C5.73478 8 5.48043 8.10536 5.29289 8.29289C5.10536 8.48043 5 8.73478 5 9C5 9.26522 5.10536 9.51957 5.29289 9.70711C5.48043 9.89464 5.73478 10 6 10H10C10.2652 10 10.5196 9.89464 10.7071 9.70711C10.8946 9.51957 11 9.26522 11 9C11 8.73478 10.8946 8.48043 10.7071 8.29289C10.5196 8.10536 10.2652 8 10 8H6Z"
                    fill="#667085"
                  />
                  <path
                    d="M2.51998 3.515C2.71288 3.065 3.03367 2.68155 3.44255 2.41223C3.85142 2.1429 4.33037 1.99957 4.81998 2H11.182C12.182 2 13.086 2.596 13.48 3.515L14.272 5.363C14.347 5.538 14.482 5.682 14.652 5.767C15.152 6.017 15.507 6.482 15.617 7.029L15.952 8.708C15.9853 8.86933 16.0016 9.03267 16.001 9.198V9.611C16.001 10.425 15.611 11.154 15.001 11.608V13.5C15.001 13.6326 14.9483 13.7598 14.8545 13.8536C14.7608 13.9473 14.6336 14 14.501 14H12.501C12.3684 14 12.2412 13.9473 12.1474 13.8536C12.0537 13.7598 12.001 13.6326 12.001 13.5V12.162C10.709 12.21 9.25598 12.25 8.00098 12.25C6.74598 12.25 5.29298 12.21 4.00098 12.162V13.5C4.00098 13.6326 3.9483 13.7598 3.85453 13.8536C3.76076 13.9473 3.63358 14 3.50098 14H1.50098C1.36837 14 1.24119 13.9473 1.14742 13.8536C1.05365 13.7598 1.00098 13.6326 1.00098 13.5V11.608C0.390977 11.154 0.000976562 10.425 0.000976562 9.611V9.198C0.00114439 9.03345 0.0175573 8.86932 0.0499766 8.708L0.384977 7.028C0.494977 6.482 0.849976 6.016 1.34898 5.767C1.52014 5.68215 1.65529 5.53884 1.72998 5.363L2.52198 3.515H2.51998Z"
                    fill="#667085"
                  />
                </svg>
              </span>
              <span>Type: {selectedCar.type}</span>
            </li>
            <li className={styles.specItem}>
              <span className={styles.specIcon} aria-hidden="true">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M3 2.5C3 2.36739 3.05268 2.24021 3.14645 2.14645C3.24021 2.05268 3.36739 2 3.5 2H8.5C8.63261 2 8.75979 2.05268 8.85355 2.14645C8.94732 2.24021 9 2.36739 9 2.5V7.5C9 7.63261 8.94732 7.75979 8.85355 7.85355C8.75979 7.94732 8.63261 8 8.5 8H3.5C3.36739 8 3.24021 7.94732 3.14645 7.85355C3.05268 7.75979 3 7.63261 3 7.5V2.5Z"
                    fill="#667085"
                  />
                  <path
                    d="M1 2C1 1.46957 1.21071 0.960859 1.58579 0.585786C1.96086 0.210714 2.46957 0 3 0L9 0C9.53043 0 10.0391 0.210714 10.4142 0.585786C10.7893 0.960859 11 1.46957 11 2V10C11.5304 10 12.0391 10.2107 12.4142 10.5858C12.7893 10.9609 13 11.4696 13 12V12.5C13 12.6326 13.0527 12.7598 13.1464 12.8536C13.2402 12.9473 13.3674 13 13.5 13C13.6326 13 13.7598 12.9473 13.8536 12.8536C13.9473 12.7598 14 12.6326 14 12.5V8H13.5C13.3674 8 13.2402 7.94732 13.1464 7.85355C13.0527 7.75979 13 7.63261 13 7.5V4.375C13 4.24239 13.0527 4.11521 13.1464 4.02145C13.2402 3.92768 13.3674 3.875 13.5 3.875H14.995C14.984 3.399 14.942 2.981 14.794 2.653C14.7148 2.46228 14.5767 2.30183 14.4 2.195C14.216 2.085 13.936 2 13.5 2C13.3674 2 13.2402 1.94732 13.1464 1.85355C13.0527 1.75979 13 1.63261 13 1.5C13 1.36739 13.0527 1.24021 13.1464 1.14645C13.2402 1.05268 13.3674 1 13.5 1C14.064 0.998667 14.5347 1.11067 14.912 1.336C15.295 1.564 15.546 1.887 15.706 2.243C16.001 2.898 16 3.708 16 4.324V7.499C16.0001 7.56474 15.9873 7.62987 15.9622 7.69065C15.9372 7.75143 15.9003 7.80666 15.8539 7.8532C15.8075 7.89974 15.7523 7.93665 15.6916 7.96184C15.6308 7.98703 15.5657 8 15.5 8H15V12.5C15 12.8978 14.842 13.2794 14.5607 13.5607C14.2794 13.842 13.8978 14 13.5 14C13.1022 14 12.7206 13.842 12.4393 13.5607C12.158 13.2794 12 12.8978 12 12.5V12C12 11.7348 11.8946 11.4804 11.7071 11.2929C11.5196 11.1054 11.2652 11 11 11V15H11.5C11.6326 15 11.7598 15.0527 11.8536 15.1464C11.9473 15.2402 12 15.3674 12 15.5C12 15.6326 11.9473 15.7598 11.8536 15.8536C11.7598 15.9473 11.6326 16 11.5 16H0.5C0.367392 16 0.240215 15.9473 0.146447 15.8536C0.0526784 15.7598 0 15.6326 0 15.5C0 15.3674 0.0526784 15.2402 0.146447 15.1464C0.240215 15.0527 0.367392 15 0.5 15H1V2Z"
                    fill="#667085"
                  />
                </svg>
              </span>
              <span>Fuel Consumption: {selectedCar.fuelConsumption}</span>
            </li>
            <li className={styles.specItem}>
              <span className={styles.specIcon} aria-hidden="true">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M8.00088 4.75397C7.57461 4.75397 7.15252 4.83793 6.75869 5.00105C6.36487 5.16418 6.00703 5.40328 5.70561 5.7047C5.4042 6.00612 5.1651 6.36395 5.00197 6.75778C4.83884 7.1516 4.75488 7.5737 4.75488 7.99997C4.75488 8.42624 4.83884 8.84833 5.00197 9.24216C5.1651 9.63598 5.4042 9.99382 5.70561 10.2952C6.00703 10.5967 6.36487 10.8358 6.75869 10.9989C7.15252 11.162 7.57461 11.246 8.00088 11.246C8.86178 11.246 9.68741 10.904 10.2962 10.2952C10.9049 9.68649 11.2469 8.86086 11.2469 7.99997C11.2469 7.13907 10.9049 6.31344 10.2962 5.7047C9.68741 5.09596 8.86178 4.75397 8.00088 4.75397Z"
                    fill="#667085"
                  />
                  <path
                    d="M9.79648 1.34299C9.26948 -0.447012 6.73148 -0.447012 6.20448 1.34299L6.11048 1.66199C6.07367 1.78694 6.00937 1.90207 5.92229 1.99895C5.83521 2.09582 5.72756 2.17198 5.60722 2.22184C5.48688 2.2717 5.35691 2.294 5.22683 2.28711C5.09675 2.28021 4.96987 2.24429 4.85548 2.18199L4.56348 2.02199C2.92348 1.12999 1.13048 2.92399 2.02348 4.56299L2.18248 4.85499C2.24478 4.96938 2.2807 5.09627 2.28759 5.22634C2.29449 5.35642 2.27219 5.48639 2.22233 5.60673C2.17247 5.72707 2.09631 5.83472 1.99943 5.9218C1.90256 6.00889 1.78743 6.07318 1.66248 6.10999L1.34348 6.20399C-0.446523 6.73099 -0.446523 9.26899 1.34348 9.79599L1.66248 9.88999C1.78743 9.92679 1.90256 9.99109 1.99943 10.0782C2.09631 10.1653 2.17247 10.2729 2.22233 10.3932C2.27219 10.5136 2.29449 10.6436 2.28759 10.7736C2.2807 10.9037 2.24478 11.0306 2.18248 11.145L2.02248 11.437C1.13048 13.077 2.92348 14.871 4.56348 13.977L4.85548 13.818C4.96987 13.7557 5.09675 13.7198 5.22683 13.7129C5.35691 13.706 5.48688 13.7283 5.60722 13.7781C5.72756 13.828 5.83521 13.9042 5.92229 14.001C6.00937 14.0979 6.07367 14.213 6.11048 14.338L6.20448 14.657C6.73148 16.447 9.26948 16.447 9.79648 14.657L9.89048 14.338C9.92728 14.213 9.99158 14.0979 10.0787 14.001C10.1657 13.9042 10.2734 13.828 10.3937 13.7781C10.5141 13.7283 10.644 13.706 10.7741 13.7129C10.9042 13.7198 11.0311 13.7557 11.1455 13.818L11.4375 13.978C13.0775 14.871 14.8715 13.076 13.9775 11.437L13.8185 11.145C13.7562 11.0306 13.7203 10.9037 13.7134 10.7736C13.7065 10.6436 13.7288 10.5136 13.7786 10.3932C13.8285 10.2729 13.9046 10.1653 14.0015 10.0782C14.0984 9.99109 14.2135 9.92679 14.3385 9.88999L14.6575 9.79599C16.4475 9.26899 16.4475 6.73099 14.6575 6.20399L14.3385 6.10999C14.2135 6.07318 14.0984 6.00889 14.0015 5.9218C13.9046 5.83472 13.8285 5.72707 13.7786 5.60673C13.7288 5.48639 13.7065 5.35642 13.7134 5.22634C13.7203 5.09627 13.7562 4.96938 13.8185 4.85499L13.9785 4.56299C14.8715 2.92299 13.0765 1.12999 11.4375 2.02299L11.1455 2.18199C11.0311 2.24429 10.9042 2.28021 10.7741 2.28711C10.644 2.294 10.5141 2.2717 10.3937 2.22184C10.2734 2.17198 10.1657 2.09582 10.0787 1.99895C9.99158 1.90207 9.92728 1.78694 9.89048 1.66199L9.79648 1.34299Z"
                    fill="#667085"
                  />
                </svg>
              </span>
              <span>Engine Size: {selectedCar.engineSize}</span>
            </li>
          </ul>

          <h2 className={styles.sectionTitle}>
            Accessories and functionalities:
          </h2>
          <ul className={`${styles.list} ${styles.iconList}`}>
            {selectedCar.accessories.map((item) => (
              <li key={item}>{item}</li>
            ))}
            {selectedCar.functionalities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
