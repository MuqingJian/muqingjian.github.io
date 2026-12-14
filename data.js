const papers=[
[3,'SpikeOPD: Stable On-Policy Distillation for Autoregressive Spiking Language Models','E. Lu, M. Jian et al. · 2026','https://arxiv.org/abs/2608.27857'],
[1,'Predicting Falls and Near Falls with Wearable IMU and ECG in Parkinsonism','M. Jian et al. · Manuscript, 2026',''],
[2,'Bidirectional Time-Frequency Pyramid Network for Enhanced Robust EEG Classification','J. Hong, S. Li, M. Jian & L. Yang · IEEE BIBM 2025','https://doi.org/10.1109/BIBM66473.2025.11357122'],
[11,'Neural and Kinematic Precursors to Falls in Parkinson’s Disease: A Multimodal Wearable Sensing Study','X. Zhu and M. Jian (equal contribution) et al. · IEEE NER 2025','https://cmsworkshops.com/NER2025/view_paper.php?PaperNum=1833'],
[5,'The Impact of Synchronized Visual and Auditory Attention on Human Perception','L. Jiang, J. Zhong, M. Jian, X. Liu, S. Cai & H. Li · ICSR + InnoBiz 2024, published 2025','https://doi.org/10.1007/978-981-96-1151-5_5']
]
const studies=[
['speech','Speech BCI','Neural generation','Can a speech decoder recover the same words from real and generated neural activity?','Internal report · 4 Dec 2026','Text-to-neural status report · §§3–4, pp. 1–2','Decode a sentence|Error rates'],
['fall','Fallmeter','Wearable sensing','When does adding ECG to shoe motion improve prediction of falls and near falls?','Manuscript','Fallmeter · Fig. 8, Table X & Eq. 4','Timing map|Fusion equation'],
['bite','BITE EEG','EEG classification','How well does an EEG classifier trained on other people transfer to a new participant?','IEEE BIBM 2025','BITE · Tables I, II & IV','Across participants|Kernel × dropout'],
['spike','SpikeOPD','Spiking language models','Can on-policy training avoid collapse while improving zero-shot accuracy?','Paper','SpikeOPD · Tables 1–2','Stability|Zero-shot tasks'],
['vision','Visual evidence search','Multimodal learning','When do two views provide enough evidence to answer a spatial question?','Method illustration','Illustrative scene and scores · No model inference','Evidence search'],
['attention','Audiovisual attention','Perception','Does looking at the speaker you are listening to help you understand speech?','ICSR + InnoBiz','Audiovisual attention · §2.2, §3 & Table 1','Two speakers'],
['motion','EEG artifact removal','Signal processing','How much movement remains after subtracting a motion reference?','Simulation','Illustrative signals only · No participant recordings','Subtraction'],
['eeg','EEG foundation models','Model benchmarking','Does the same EEG backbone lead on movement, sleep staging and emotion recognition?','Research manuscript','Benchmarking Large Foundation EEG Models · Table IX','Task comparison'],
['pulse','Pulse quality','Wearable sensing','Which pulse intervals survive a quality screen?','Simulation','Synthetic intervals · No employer data or code','Quality screen'],
['outcomes','LVAD outcomes','Clinical statistics','How much could missing follow-up change a reported outcome rate?','Simulation','Fictional cohort · No clinical estimates','Missing data'],
['ground','NeuroGround','Temporal grounding','Can a system recognize an EEG event yet still miss its start and end?','Course project','NeuroGround · §III, Tables II & IV','Interval overlap|Dataset results'],
['ner','Before a fall','Multimodal sensing','When do EEG and gait changes appear relative to a fall or near fall?','IEEE NER 2025','Neural and Kinematic Precursors · Fig. 1 & §III','Event timeline']
]
const examples={
6:['EEG artifact removal','Signal processing','Can motion sensors help separate movement artifacts from brain rhythms?','The top trace contains an oscillation and a movement artifact. Subtract a scaled motion reference to clean the lower trace.','Reference subtraction',70],
8:['Pulse quality','Wearable sensing','Which pulse intervals survive a quality screen?','Each bar represents a pulse interval. Adjust the quality cutoff to exclude noisy observations shown in amber.','Minimum quality',50],
9:['LVAD outcomes','Clinical statistics','How does missing follow-up affect a reported outcome rate?','Explore a fictional cohort of 100 people. Teal indicates a recorded positive outcome, amber a recorded negative, and gray missing follow-up.','Missing records',20],
}
